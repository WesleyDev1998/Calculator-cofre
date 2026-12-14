package com.secure.calcvault;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.ContentValues;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.DocumentsContract;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.MimeTypeMap;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.IntentSenderRequest;
import androidx.activity.result.PickVisualMediaRequest;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.view.GravityCompat;
import androidx.drawerlayout.widget.DrawerLayout;
import androidx.recyclerview.widget.GridLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.google.android.material.button.MaterialButton;
import com.google.android.material.floatingactionbutton.FloatingActionButton;

import java.io.File;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import javax.crypto.SecretKey;

public class VaultActivity extends AppCompatActivity implements MediaAdapter.OnMediaClickListener {

    private DrawerLayout drawerLayout;
    private RecyclerView rvMediaGrid;
    private LinearLayout emptyStateContainer;
    private LinearLayout selectionActionBar;
    private FrameLayout loadingOverlay;
    private TextView tvLoadingMessage;
    private TextView tvVaultTitle;
    private MaterialButton btnSelectMode;
    private FloatingActionButton fabAddMedia;

    private final List<MediaItem> mediaItems = new ArrayList<>();
    private MediaAdapter mediaAdapter;
    private ExecutorService ioExecutor;

    private boolean isLaunchingSystemDialog = false;
    private boolean isNavigatingToViewer = false;

    private ActivityResultLauncher<PickVisualMediaRequest> pickMediaLauncher;
    private ActivityResultLauncher<IntentSenderRequest> deleteOriginalsLauncher;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        getWindow().setFlags(
                WindowManager.LayoutParams.FLAG_SECURE,
                WindowManager.LayoutParams.FLAG_SECURE
        );

        if (!VaultSession.getInstance().isActive()) {
            finish();
            return;
        }

        setContentView(R.layout.activity_vault);

        drawerLayout = findViewById(R.id.drawerLayout);
        rvMediaGrid = findViewById(R.id.rvMediaGrid);
        emptyStateContainer = findViewById(R.id.emptyStateContainer);
        selectionActionBar = findViewById(R.id.selectionActionBar);
        loadingOverlay = findViewById(R.id.loadingOverlay);
        tvLoadingMessage = findViewById(R.id.tvLoadingMessage);
        tvVaultTitle = findViewById(R.id.tvVaultTitle);
        btnSelectMode = findViewById(R.id.btnSelectMode);
        fabAddMedia = findViewById(R.id.fabAddMedia);

        updateVaultHeaderTitle();

        MaterialButton btnOpenDrawer = findViewById(R.id.btnOpenDrawer);
        MaterialButton btnLockVault = findViewById(R.id.btnLockVault);
        MaterialButton btnBatchCancel = findViewById(R.id.btnBatchCancel);
        MaterialButton btnBatchRestore = findViewById(R.id.btnBatchRestore);
        MaterialButton btnBatchDelete = findViewById(R.id.btnBatchDelete);

        MaterialButton btnChangeVaultPassword = findViewById(R.id.btnChangeVaultPassword);
        MaterialButton btnSecurityInfo = findViewById(R.id.btnSecurityInfo);
        MaterialButton btnDrawerLockNow = findViewById(R.id.btnDrawerLockNow);

        ioExecutor = Executors.newSingleThreadExecutor();

        rvMediaGrid.setLayoutManager(new GridLayoutManager(this, 3));
        mediaAdapter = new MediaAdapter(
                this,
                mediaItems,
                VaultSession.getInstance().getVaultDirectory(),
                VaultSession.getInstance().getSecretKey(),
                this
        );
        rvMediaGrid.setAdapter(mediaAdapter);

        registerActivityLaunchers();

        btnOpenDrawer.setOnClickListener(v -> drawerLayout.openDrawer(GravityCompat.START));
        btnLockVault.setOnClickListener(v -> lockAndExitVault());
        btnDrawerLockNow.setOnClickListener(v -> lockAndExitVault());
        fabAddMedia.setOnClickListener(v -> launchMediaPicker());

        if (btnSelectMode != null) {
            btnSelectMode.setOnClickListener(v -> {
                if (mediaItems.isEmpty()) {
                    Toast.makeText(this, "O cofre está vazio.", Toast.LENGTH_SHORT).show();
                    return;
                }
                if (!mediaAdapter.isSelectionMode()) {
                    mediaAdapter.setSelectionMode(true);
                } else {
                    mediaAdapter.toggleSelectAll();
                }
            });
        }

        if (btnBatchCancel != null) {
            btnBatchCancel.setOnClickListener(v -> mediaAdapter.setSelectionMode(false));
        }

        if (btnBatchRestore != null) {
            btnBatchRestore.setOnClickListener(v -> {
                List<MediaItem> selected = mediaAdapter.getSelectedItems();
                if (selected.isEmpty()) {
                    Toast.makeText(this, "Selecione ao menos 1 foto ou vídeo.", Toast.LENGTH_SHORT).show();
                    return;
                }
                restoreSelectedMediaBatch(selected);
            });
        }

        if (btnBatchDelete != null) {
            btnBatchDelete.setOnClickListener(v -> {
                List<MediaItem> selected = mediaAdapter.getSelectedItems();
                if (selected.isEmpty()) {
                    Toast.makeText(this, "Selecione ao menos 1 foto ou vídeo.", Toast.LENGTH_SHORT).show();
                    return;
                }
                confirmBatchPermanentDeletion(selected);
            });
        }

        btnChangeVaultPassword.setOnClickListener(v -> {
            drawerLayout.closeDrawer(GravityCompat.START);
            showChangePasswordDialog();
        });

        btnSecurityInfo.setOnClickListener(v -> {
            drawerLayout.closeDrawer(GravityCompat.START);
            new AlertDialog.Builder(this)
                    .setTitle("Segurança Criptográfica")
                    .setMessage("• Algoritmo: AES-256 (CTR Streaming 128KB + GCM Key Wrap)\\n• Derivação: PBKDF2-HMAC-SHA256 (65.536 iterações)\\n• Miniaturas Criptografadas (.thumb) para abertura instantânea de vídeos\\n• Proteção: FLAG_SECURE e Auto-Lock ativo")
                    .setPositiveButton("OK", null)
                    .show();
        });

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (drawerLayout.isDrawerOpen(GravityCompat.START)) {
                    drawerLayout.closeDrawer(GravityCompat.START);
                } else if (mediaAdapter != null && mediaAdapter.isSelectionMode()) {
                    mediaAdapter.setSelectionMode(false);
                } else {
                    lockAndExitVault();
                }
            }
        });

        loadVaultIndexAsync();
    }

    /**
     * Detalhe sutil exclusivo para o dono: ponto final discreto ("Cofre Privado.") no cofre principal
     * e sem ponto ("Cofre Privado") no cofre secundário, sem jamais exibir a palavra "Falso".
     */
    private void updateVaultHeaderTitle() {
        if (tvVaultTitle != null) {
            tvVaultTitle.setText(VaultSession.getInstance().isDecoySession() ? "Cofre Privado" : "Cofre Privado.");
        }
    }

    @Override
    public void onSelectionChanged(int selectedCount, boolean inSelectionMode) {
        if (inSelectionMode) {
            if (tvVaultTitle != null) {
                tvVaultTitle.setText(selectedCount + " selecionado(s)");
            }
            if (btnSelectMode != null) {
                boolean allSelected = !mediaItems.isEmpty() && selectedCount == mediaItems.size();
                btnSelectMode.setText(allSelected ? "Limpar" : "Todos");
            }
            if (selectionActionBar != null) {
                selectionActionBar.setVisibility(View.VISIBLE);
            }
            if (fabAddMedia != null) {
                fabAddMedia.setVisibility(View.GONE);
            }
        } else {
            updateVaultHeaderTitle();
            if (btnSelectMode != null) {
                btnSelectMode.setText("Selecionar");
            }
            if (selectionActionBar != null) {
                selectionActionBar.setVisibility(View.GONE);
            }
            if (fabAddMedia != null) {
                fabAddMedia.setVisibility(View.VISIBLE);
            }
        }
    }

    private void showChangePasswordDialog() {
        View view = LayoutInflater.from(this).inflate(R.layout.dialog_change_password, null);

        final EditText etNewPwd = view.findViewById(R.id.etNewVaultPassword);
        final EditText etConfirmPwd = view.findViewById(R.id.etConfirmVaultPassword);
        MaterialButton btnCancel = view.findViewById(R.id.btnCancelChangePwd);
        MaterialButton btnConfirm = view.findViewById(R.id.btnConfirmChangePwd);

        AlertDialog dialog = new AlertDialog.Builder(this)
                .setView(view)
                .create();

        btnCancel.setOnClickListener(v -> dialog.dismiss());

        btnConfirm.setOnClickListener(v -> {
            String newPwd = etNewPwd.getText().toString().trim();
            String confirmPwd = etConfirmPwd.getText().toString().trim();

            if (!newPwd.equals(confirmPwd)) {
                Toast.makeText(this, "As senhas digitadas não coincidem.", Toast.LENGTH_LONG).show();
                return;
            }

            int result = CryptoManager.changeActiveVaultPassword(this, newPwd);
            if (result == CryptoManager.PWD_CHANGE_SUCCESS) {
                Toast.makeText(this, "Senha deste cofre redefinida com sucesso!", Toast.LENGTH_LONG).show();
                dialog.dismiss();
            } else if (result == CryptoManager.PWD_CHANGE_CONFLICT_OTHER_VAULT) {
                Toast.makeText(this, "Escolha uma senha diferente da usada no outro cofre.", Toast.LENGTH_LONG).show();
            } else if (result == CryptoManager.PWD_CHANGE_INVALID_FORMAT) {
                Toast.makeText(this, "Use ao menos 4 dígitos numéricos (diferente de 0000).", Toast.LENGTH_LONG).show();
            } else {
                Toast.makeText(this, "Erro ao atualizar a senha do cofre.", Toast.LENGTH_LONG).show();
            }
        });

        dialog.show();
        if (dialog.getWindow() != null) {
            int maxWidth = (int) (getResources().getDisplayMetrics().widthPixels * 0.90f);
            dialog.getWindow().setLayout(maxWidth, ViewGroup.LayoutParams.WRAP_CONTENT);
        }
    }

    private void registerActivityLaunchers() {
        pickMediaLauncher = registerForActivityResult(
                new ActivityResultContracts.PickMultipleVisualMedia(25),
                uris -> {
                    isLaunchingSystemDialog = false;
                    if (uris != null && !uris.isEmpty()) {
                        importSelectedMedia(uris);
                    }
                }
        );

        deleteOriginalsLauncher = registerForActivityResult(
                new ActivityResultContracts.StartIntentSenderForResult(),
                result -> {
                    isLaunchingSystemDialog = false;
                    if (result.getResultCode() == Activity.RESULT_OK) {
                        Toast.makeText(this, "Arquivos originais removidos da galeria pública.", Toast.LENGTH_SHORT).show();
                    }
                }
        );
    }

    private void launchMediaPicker() {
        isLaunchingSystemDialog = true;
        pickMediaLauncher.launch(new PickVisualMediaRequest.Builder()
                .setMediaType(ActivityResultContracts.PickVisualMedia.ImageAndVideo.INSTANCE)
                .build());
    }

    private void loadVaultIndexAsync() {
        if (!VaultSession.getInstance().isActive()) {
            lockAndExitVault();
            return;
        }

        File vaultDir = VaultSession.getInstance().getVaultDirectory();
        SecretKey key = VaultSession.getInstance().getSecretKey();

        ioExecutor.execute(() -> {
            List<MediaItem> loaded = CryptoManager.loadMediaIndex(vaultDir, key);
            Collections.sort(loaded, (a, b) -> Long.compare(b.getTimestamp(), a.getTimestamp()));

            runOnUiThread(() -> {
                mediaItems.clear();
                mediaItems.addAll(loaded);
                mediaAdapter.notifyDataSetChanged();
                updateEmptyState();
            });
        });
    }

    private void importSelectedMedia(List<Uri> uris) {
        if (!VaultSession.getInstance().isActive()) {
            lockAndExitVault();
            return;
        }

        showLoading("Criptografando mídias em alta velocidade...");
        File vaultDir = VaultSession.getInstance().getVaultDirectory();
        SecretKey secretKey = VaultSession.getInstance().getSecretKey();

        ioExecutor.execute(() -> {
            int importedCount = 0;
            List<Uri> successfullyImportedUris = new ArrayList<>();
            List<MediaItem> currentIndex = CryptoManager.loadMediaIndex(vaultDir, secretKey);

            for (Uri uri : uris) {
                try {
                    String originalName = queryFileName(uri);
                    String mimeType = getContentResolver().getType(uri);
                    if (mimeType == null) {
                        mimeType = "image/jpeg";
                    }

                    String uniqueId = UUID.randomUUID().toString();
                    String encryptedFileName = uniqueId.replace("-", "") + ".bin";
                    File destFile = new File(vaultDir, encryptedFileName);

                    try (InputStream is = getContentResolver().openInputStream(uri)) {
                        if (is != null) {
                            CryptoManager.encryptStreamToFile(is, destFile, secretKey);
                            boolean isVideo = mimeType.startsWith("video/");
                            // Pré-gera miniatura criptografada (.thumb) para carregamento instantâneo na grade
                            CryptoManager.decryptThumbnailInMemory(
                                    VaultActivity.this,
                                    destFile,
                                    isVideo,
                                    320,
                                    secretKey
                            );
                            MediaItem newItem = new MediaItem(
                                    uniqueId,
                                    encryptedFileName,
                                    originalName,
                                    mimeType,
                                    System.currentTimeMillis()
                            );
                            currentIndex.add(0, newItem);
                            successfullyImportedUris.add(uri);
                            importedCount++;
                        }
                    }
                } catch (Exception ignored) {
                }
            }

            CryptoManager.saveMediaIndex(vaultDir, secretKey, currentIndex);
            final int finalCount = importedCount;

            runOnUiThread(() -> {
                hideLoading();
                loadVaultIndexAsync();
                if (finalCount > 0) {
                    Toast.makeText(this, finalCount + " arquivo(s) protegido(s) no cofre.", Toast.LENGTH_SHORT).show();
                    // Importacao nao destrutiva: manter originais no armazenamento publico. Remocao deve ser manual e confirmada.
                }
            });
        });
    }

    private void sanitizePublicOriginals(List<Uri> importedUris) {
        List<Uri> remainingForMediaStoreRequest = new ArrayList<>();
        ContentResolver resolver = getContentResolver();

        for (Uri uri : importedUris) {
            boolean deletedDirectly = false;
            try {
                if (DocumentsContract.isDocumentUri(this, uri)) {
                    deletedDirectly = DocumentsContract.deleteDocument(resolver, uri);
                }
                if (!deletedDirectly) {
                    int rows = resolver.delete(uri, null, null);
                    deletedDirectly = (rows > 0);
                }
            } catch (Exception ignored) {
            }

            if (!deletedDirectly) {
                Uri mediaStoreUri = resolveToMediaStoreUri(uri);
                if (mediaStoreUri != null) {
                    remainingForMediaStoreRequest.add(mediaStoreUri);
                }
            }
        }

        if (!remainingForMediaStoreRequest.isEmpty() && Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            try {
                PendingIntent deletePendingIntent = MediaStore.createDeleteRequest(resolver, remainingForMediaStoreRequest);
                isLaunchingSystemDialog = true;
                IntentSenderRequest request = new IntentSenderRequest.Builder(deletePendingIntent.getIntentSender()).build();
                deleteOriginalsLauncher.launch(request);
            } catch (Exception ignored) {
                isLaunchingSystemDialog = false;
            }
        }
    }

    private Uri resolveToMediaStoreUri(Uri uri) {
        try {
            String authority = uri.getAuthority();
            if ("media".equals(authority)) {
                List<String> segments = uri.getPathSegments();
                if (segments.size() >= 2) {
                    long id = Long.parseLong(segments.get(segments.size() - 1));
                    String mime = getContentResolver().getType(uri);
                    if (mime != null && mime.startsWith("video/")) {
                        return ContentUris.withAppendedId(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, id);
                    } else {
                        return ContentUris.withAppendedId(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, id);
                    }
                }
            }
        } catch (Exception ignored) {
        }
        return null;
    }

    @Override
    public void onMediaClick(int position, MediaItem item) {
        isNavigatingToViewer = true;
        Intent intent = new Intent(this, MediaViewerActivity.class);
        intent.putExtra("INITIAL_POSITION", position);
        startActivity(intent);
    }

    /**
     * Restaura múltiplos arquivos selecionados de uma só vez para a Galeria Pública
     * e remove as cópias criptografadas do cofre.
     */
    private void restoreSelectedMediaBatch(List<MediaItem> selectedItems) {
        if (!VaultSession.getInstance().isActive() || selectedItems.isEmpty()) {
            return;
        }

        showLoading("Restaurando " + selectedItems.size() + " arquivo(s) para a galeria...");
        File vaultDir = VaultSession.getInstance().getVaultDirectory();
        SecretKey secretKey = VaultSession.getInstance().getSecretKey();

        ioExecutor.execute(() -> {
            int restoredCount = 0;
            Set<String> restoredIds = new HashSet<>();
            ContentResolver resolver = getContentResolver();

            for (MediaItem item : selectedItems) {
                try {
                    File encryptedFile = new File(vaultDir, item.getEncryptedFileName());
                    if (!encryptedFile.exists()) continue;

                    ContentValues values = new ContentValues();
                    values.put(MediaStore.MediaColumns.DISPLAY_NAME, item.getOriginalName());
                    values.put(MediaStore.MediaColumns.MIME_TYPE, item.getMimeType());

                    Uri collectionUri = item.isVideo()
                            ? MediaStore.Video.Media.EXTERNAL_CONTENT_URI
                            : MediaStore.Images.Media.EXTERNAL_CONTENT_URI;

                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        values.put(MediaStore.MediaColumns.RELATIVE_PATH,
                                (item.isVideo() ? Environment.DIRECTORY_MOVIES : Environment.DIRECTORY_PICTURES) + "/Restaurados");
                    }

                    Uri targetUri = resolver.insert(collectionUri, values);
                    if (targetUri != null) {
                        boolean copiedOk = false;
                        try (OutputStream os = resolver.openOutputStream(targetUri)) {
                            if (os != null) {
                                CryptoManager.decryptFileToStream(encryptedFile, os, secretKey);
                                os.flush();
                                copiedOk = true;
                            }
                        }
                        if (copiedOk) {
                            // Assim que restaurado na galeria pública, exclui imediatamente o arquivo do cofre
                            CryptoManager.secureDeleteVaultMediaFiles(vaultDir, item);
                            restoredIds.add(item.getId());
                            restoredCount++;
                        }
                    }
                } catch (Exception ignored) {
                }
            }

            if (!restoredIds.isEmpty()) {
                List<MediaItem> currentIndex = CryptoManager.loadMediaIndex(vaultDir, secretKey);
                List<MediaItem> updatedIndex = new ArrayList<>();
                for (MediaItem item : currentIndex) {
                    if (!restoredIds.contains(item.getId())) {
                        updatedIndex.add(item);
                    }
                }
                CryptoManager.saveMediaIndex(vaultDir, secretKey, updatedIndex);
            }

            final int finalRestored = restoredCount;
            runOnUiThread(() -> {
                hideLoading();
                mediaAdapter.setSelectionMode(false);
                loadVaultIndexAsync();
                Toast.makeText(this,
                        finalRestored > 0
                                ? finalRestored + " mídia(s) restaurada(s) e excluída(s) do cofre!"
                                : "Erro ao restaurar mídias.",
                        Toast.LENGTH_SHORT).show();
            });
        });
    }

    private void confirmBatchPermanentDeletion(List<MediaItem> selectedItems) {
        int count = selectedItems.size();
        new AlertDialog.Builder(this)
                .setTitle("Excluir " + count + " arquivo(s)")
                .setMessage("Deseja destruir permanentemente os " + count + " arquivos selecionados de forma irreversível?")
                .setPositiveButton("Excluir Tudo", (dialog, which) -> deleteSelectedMediaBatch(selectedItems))
                .setNegativeButton("Cancelar", null)
                .show();
    }

    private void deleteSelectedMediaBatch(List<MediaItem> selectedItems) {
        if (!VaultSession.getInstance().isActive() || selectedItems.isEmpty()) {
            return;
        }

        showLoading("Destruindo " + selectedItems.size() + " arquivo(s) de forma segura...");
        File vaultDir = VaultSession.getInstance().getVaultDirectory();
        SecretKey secretKey = VaultSession.getInstance().getSecretKey();

        ioExecutor.execute(() -> {
            Set<String> deletedIds = new HashSet<>();
            for (MediaItem item : selectedItems) {
                File targetFile = new File(vaultDir, item.getEncryptedFileName());
                secureOverwriteAndDeleteFile(targetFile);
                File thumbFile = CryptoManager.getEncryptedThumbnailFile(targetFile);
                if (thumbFile.exists()) {
                    thumbFile.delete();
                }
                deletedIds.add(item.getId());
            }

            List<MediaItem> currentIndex = CryptoManager.loadMediaIndex(vaultDir, secretKey);
            List<MediaItem> updatedIndex = new ArrayList<>();
            for (MediaItem item : currentIndex) {
                if (!deletedIds.contains(item.getId())) {
                    updatedIndex.add(item);
                }
            }
            CryptoManager.saveMediaIndex(vaultDir, secretKey, updatedIndex);

            final int count = deletedIds.size();
            runOnUiThread(() -> {
                hideLoading();
                mediaAdapter.setSelectionMode(false);
                loadVaultIndexAsync();
                Toast.makeText(this, count + " arquivo(s) destruído(s) permanentemente.", Toast.LENGTH_SHORT).show();
            });
        });
    }

    private void secureOverwriteAndDeleteFile(File targetFile) {
        if (targetFile != null && targetFile.exists()) {
            try (RandomAccessFile raf = new RandomAccessFile(targetFile, "rws")) {
                long length = Math.min(targetFile.length(), 65536);
                byte[] zeros = new byte[(int) length];
                raf.seek(0);
                raf.write(zeros);
            } catch (Exception ignored) {
            }
            targetFile.delete();
        }
    }

    private String queryFileName(Uri uri) {
        String result = null;
        if ("content".equals(uri.getScheme())) {
            try (Cursor cursor = getContentResolver().query(uri, null, null, null, null)) {
                if (cursor != null && cursor.moveToFirst()) {
                    int index = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                    if (index >= 0) {
                        result = cursor.getString(index);
                    }
                }
            } catch (Exception ignored) {
            }
        }
        if (result == null) {
            String ext = MimeTypeMap.getSingleton().getExtensionFromMimeType(getContentResolver().getType(uri));
            result = "midia_" + System.currentTimeMillis() + "." + (ext != null ? ext : "jpg");
        }
        return result;
    }

    private void updateEmptyState() {
        if (mediaItems.isEmpty()) {
            emptyStateContainer.setVisibility(View.VISIBLE);
            rvMediaGrid.setVisibility(View.GONE);
        } else {
            emptyStateContainer.setVisibility(View.GONE);
            rvMediaGrid.setVisibility(View.VISIBLE);
        }
    }

    private void showLoading(String message) {
        tvLoadingMessage.setText(message);
        loadingOverlay.setVisibility(View.VISIBLE);
    }

    private void hideLoading() {
        loadingOverlay.setVisibility(View.GONE);
    }

    @Override
    protected void onResume() {
        super.onResume();
        isNavigatingToViewer = false;
        if (!VaultSession.getInstance().isActive()) {
            lockAndExitVault();
        } else {
            loadVaultIndexAsync();
        }
    }

    @Override
    protected void onStop() {
        super.onStop();
        if (!isLaunchingSystemDialog && !isNavigatingToViewer && !isChangingConfigurations()) {
            lockAndExitVault();
        }
    }

    @Override
    protected void onDestroy() {
        if (mediaAdapter != null) {
            mediaAdapter.releaseMemory();
        }
        if (ioExecutor != null) {
            ioExecutor.shutdownNow();
        }
        super.onDestroy();
    }

    private void lockAndExitVault() {
        if (mediaAdapter != null) {
            mediaAdapter.releaseMemory();
        }
        VaultSession.getInstance().clearSession();
        finish();
    }
}
