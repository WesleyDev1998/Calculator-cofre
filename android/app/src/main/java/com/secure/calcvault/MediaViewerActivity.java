package com.secure.calcvault;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.util.DisplayMetrics;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.MediaController;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;
import android.widget.VideoView;

import androidx.activity.OnBackPressedCallback;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.RecyclerView;
import androidx.viewpager2.widget.ViewPager2;

import com.google.android.material.button.MaterialButton;

import java.io.BufferedOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import javax.crypto.SecretKey;

/**
 * Visualizador em tela cheia minimalista:
 * - Controles reduzidos às setas laterais (❮ / ❯) e topo discreto.
 * - Ocultação automática após 2,5 segundos OU ao dar 1 clique na foto/vídeo para ver 100% do conteúdo.
 * - Reprodução acelerada de vídeos com buffer direto de 128KB (AES-CTR) e pré-carregamento em background.
 */
public class MediaViewerActivity extends AppCompatActivity {

    private static final long AUTO_HIDE_DELAY_MS = 2500L;

    private ViewPager2 viewPagerMedia;
    private LinearLayout viewerTopBar;
    private TextView tvViewerFileName;
    private TextView tvViewerCounter;
    private MaterialButton btnPrevMedia;
    private MaterialButton btnNextMedia;

    private final List<MediaItem> mediaList = new ArrayList<>();
    private final List<File> tempVideoFiles = new ArrayList<>();
    private final Map<String, File> sessionVideoCache = new ConcurrentHashMap<>();
    private ExecutorService decryptExecutor;
    private final Handler uiHandler = new Handler(Looper.getMainLooper());
    private boolean controlsVisible = true;
    private boolean isReturningToVaultGrid = false;

    private final Runnable hideControlsRunnable = () -> setControlsVisible(false);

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

        setContentView(R.layout.activity_media_viewer);

        viewPagerMedia = findViewById(R.id.viewPagerMedia);
        viewerTopBar = findViewById(R.id.viewerTopBar);
        tvViewerFileName = findViewById(R.id.tvViewerFileName);
        tvViewerCounter = findViewById(R.id.tvViewerCounter);
        btnPrevMedia = findViewById(R.id.btnPrevMedia);
        btnNextMedia = findViewById(R.id.btnNextMedia);
        MaterialButton btnCloseViewer = findViewById(R.id.btnCloseViewer);
        MaterialButton btnViewerRestore = findViewById(R.id.btnViewerRestore);

        decryptExecutor = Executors.newFixedThreadPool(3);

        File vaultDir = VaultSession.getInstance().getVaultDirectory();
        SecretKey secretKey = VaultSession.getInstance().getSecretKey();

        List<MediaItem> loaded = CryptoManager.loadMediaIndex(vaultDir, secretKey);
        Collections.sort(loaded, (a, b) -> Long.compare(b.getTimestamp(), a.getTimestamp()));
        mediaList.addAll(loaded);

        if (mediaList.isEmpty()) {
            finish();
            return;
        }

        int initialPos = getIntent().getIntExtra("INITIAL_POSITION", 0);
        if (initialPos < 0 || initialPos >= mediaList.size()) {
            initialPos = 0;
        }

        // Mantém a página adjacente pré-carregada para transição e vídeo instantâneos
        viewPagerMedia.setOffscreenPageLimit(1);

        ViewerPagerAdapter adapter = new ViewerPagerAdapter(vaultDir, secretKey);
        viewPagerMedia.setAdapter(adapter);
        viewPagerMedia.setCurrentItem(initialPos, false);
        updateHeaderAndButtons(initialPos);
        scheduleAutoHideControls();
        preloadAdjacentVideoAsync(initialPos, vaultDir, secretKey);

        viewPagerMedia.registerOnPageChangeCallback(new ViewPager2.OnPageChangeCallback() {
            @Override
            public void onPageSelected(int position) {
                super.onPageSelected(position);
                updateHeaderAndButtons(position);
                // ViewPager2 mantém páginas adjacentes vivas. Pause todos os vídeos fora da página atual.
                RecyclerView pagerRecycler = (RecyclerView) viewPagerMedia.getChildAt(0);
                if (pagerRecycler != null) {
                    for (int i = 0; i < pagerRecycler.getChildCount(); i++) {
                        View page = pagerRecycler.getChildAt(i);
                        int pagePosition = pagerRecycler.getChildAdapterPosition(page);
                        if (pagePosition != position) {
                            VideoView pageVideo = findVideoView(page);
                            if (pageVideo != null && pageVideo.isPlaying()) pageVideo.pause();
                        }
                    }
                }
                adapter.notifyItemChanged(position);
                if (controlsVisible) {
                    scheduleAutoHideControls();
                }
                preloadAdjacentVideoAsync(position, vaultDir, secretKey);
            }
        });

        btnPrevMedia.setOnClickListener(v -> {
            int curr = viewPagerMedia.getCurrentItem();
            if (curr > 0) {
                viewPagerMedia.setCurrentItem(curr - 1, true);
                scheduleAutoHideControls();
            }
        });

        btnNextMedia.setOnClickListener(v -> {
            int curr = viewPagerMedia.getCurrentItem();
            if (curr < mediaList.size() - 1) {
                viewPagerMedia.setCurrentItem(curr + 1, true);
                scheduleAutoHideControls();
            }
        });

        if (btnViewerRestore != null) {
            btnViewerRestore.setOnClickListener(v -> restoreCurrentMediaAndRemoveFromVault(vaultDir, secretKey, adapter));
        }

        btnCloseViewer.setOnClickListener(v -> returnToVaultGrid());

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                returnToVaultGrid();
            }
        });
    }

    /**
     * Restaura a mídia aberta para a galeria pública e a exclui imediatamente do cofre.
     */
    private void restoreCurrentMediaAndRemoveFromVault(File vaultDir, SecretKey secretKey, ViewerPagerAdapter adapter) {
        if (mediaList.isEmpty()) {
            return;
        }
        final int currentPos = viewPagerMedia.getCurrentItem();
        if (currentPos < 0 || currentPos >= mediaList.size()) {
            return;
        }
        final MediaItem item = mediaList.get(currentPos);

        decryptExecutor.execute(() -> {
            boolean restoredOk = false;
            try {
                File encryptedFile = new File(vaultDir, item.getEncryptedFileName());
                if (encryptedFile.exists()) {
                    ContentResolver resolver = getContentResolver();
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
                        try (OutputStream os = resolver.openOutputStream(targetUri)) {
                            if (os != null) {
                                CryptoManager.decryptFileToStream(encryptedFile, os, secretKey);
                                os.flush();
                                restoredOk = true;
                            }
                        }
                    }
                }

                if (restoredOk) {
                    // Exclui o arquivo criptografado (.bin) e sua miniatura (.thumb) do cofre
                    CryptoManager.secureDeleteVaultMediaFiles(vaultDir, item);

                    List<MediaItem> currentIndex = CryptoManager.loadMediaIndex(vaultDir, secretKey);
                    List<MediaItem> updatedIndex = new ArrayList<>();
                    for (MediaItem indexed : currentIndex) {
                        if (!indexed.getId().equals(item.getId())) {
                            updatedIndex.add(indexed);
                        }
                    }
                    CryptoManager.saveMediaIndex(vaultDir, secretKey, updatedIndex);
                }
            } catch (Exception ignored) {
            }

            final boolean success = restoredOk;
            runOnUiThread(() -> {
                if (!success) {
                    Toast.makeText(this, "Erro ao restaurar arquivo.", Toast.LENGTH_SHORT).show();
                    return;
                }
                Toast.makeText(this, "Mídia restaurada e excluída do cofre!", Toast.LENGTH_SHORT).show();
                if (currentPos < mediaList.size() && mediaList.get(currentPos).getId().equals(item.getId())) {
                    mediaList.remove(currentPos);
                    adapter.notifyDataSetChanged();
                }
                if (mediaList.isEmpty()) {
                    returnToVaultGrid();
                } else {
                    int nextPos = Math.min(currentPos, mediaList.size() - 1);
                    viewPagerMedia.setCurrentItem(nextPos, false);
                    updateHeaderAndButtons(nextPos);
                }
            });
        });
    }

    /**
     * Alterna a visibilidade das setas e do nome do arquivo com 1 clique na tela.
     * Se ficar visível, agenda o desaparecimento automático após 2,5 segundos.
     */
    private void toggleControlsVisibility() {
        setControlsVisible(!controlsVisible);
        if (controlsVisible) {
            scheduleAutoHideControls();
        }
    }

    private void scheduleAutoHideControls() {
        uiHandler.removeCallbacks(hideControlsRunnable);
        uiHandler.postDelayed(hideControlsRunnable, AUTO_HIDE_DELAY_MS);
    }

    private void setControlsVisible(boolean visible) {
        controlsVisible = visible;
        uiHandler.removeCallbacks(hideControlsRunnable);

        int currentPos = viewPagerMedia != null ? viewPagerMedia.getCurrentItem() : 0;
        boolean canGoPrev = currentPos > 0;
        boolean canGoNext = currentPos < mediaList.size() - 1;

        if (viewerTopBar != null) {
            viewerTopBar.animate()
                    .alpha(visible ? 1f : 0f)
                    .setDuration(180)
                    .withStartAction(() -> {
                        if (visible) viewerTopBar.setVisibility(View.VISIBLE);
                    })
                    .withEndAction(() -> {
                        if (!visible) viewerTopBar.setVisibility(View.GONE);
                    })
                    .start();
        }

        if (btnPrevMedia != null) {
            boolean showPrev = visible && canGoPrev;
            btnPrevMedia.animate()
                    .alpha(showPrev ? 1f : 0f)
                    .setDuration(180)
                    .withStartAction(() -> {
                        if (showPrev) btnPrevMedia.setVisibility(View.VISIBLE);
                    })
                    .withEndAction(() -> {
                        if (!showPrev) btnPrevMedia.setVisibility(View.GONE);
                    })
                    .start();
        }

        if (btnNextMedia != null) {
            boolean showNext = visible && canGoNext;
            btnNextMedia.animate()
                    .alpha(showNext ? 1f : 0f)
                    .setDuration(180)
                    .withStartAction(() -> {
                        if (showNext) btnNextMedia.setVisibility(View.VISIBLE);
                    })
                    .withEndAction(() -> {
                        if (!showNext) btnNextMedia.setVisibility(View.GONE);
                    })
                    .start();
        }
    }

    private VideoView findVideoView(View root) {
        if (root instanceof VideoView) return (VideoView) root;
        if (root instanceof ViewGroup) {
            ViewGroup group = (ViewGroup) root;
            for (int i = 0; i < group.getChildCount(); i++) {
                VideoView found = findVideoView(group.getChildAt(i));
                if (found != null) return found;
            }
        }
        return null;
    }

    private void updateHeaderAndButtons(int position) {
        if (position >= 0 && position < mediaList.size()) {
            MediaItem current = mediaList.get(position);
            tvViewerFileName.setText(current.getOriginalName());
            tvViewerCounter.setText((position + 1) + " / " + mediaList.size());

            boolean canGoPrev = position > 0;
            boolean canGoNext = position < mediaList.size() - 1;

            btnPrevMedia.setEnabled(canGoPrev);
            btnPrevMedia.setVisibility(controlsVisible && canGoPrev ? View.VISIBLE : View.GONE);

            btnNextMedia.setEnabled(canGoNext);
            btnNextMedia.setVisibility(controlsVisible && canGoNext ? View.VISIBLE : View.GONE);
        }
    }

    /**
     * Pré-descriptografa vídeos vizinhos em background com buffer de 128KB para que,
     * ao deslizar para um vídeo, ele comece a reproduzir imediatamente sem espera.
     */
    private void preloadAdjacentVideoAsync(int centerPos, File vaultDir, SecretKey secretKey) {
        int[] candidates = {centerPos, centerPos + 1, centerPos - 1};
        for (int pos : candidates) {
            if (pos >= 0 && pos < mediaList.size()) {
                MediaItem item = mediaList.get(pos);
                if (item.isVideo() && !sessionVideoCache.containsKey(item.getId())) {
                    decryptExecutor.execute(() -> {
                        try {
                            File encryptedFile = new File(vaultDir, item.getEncryptedFileName());
                            getOrDecryptFastVideoFile(item, encryptedFile, secretKey);
                        } catch (Exception ignored) {
                        }
                    });
                }
            }
        }
    }

    private File getOrDecryptFastVideoFile(MediaItem item, File encryptedFile, SecretKey secretKey) throws Exception {
        File cached = sessionVideoCache.get(item.getId());
        if (cached != null && cached.exists() && cached.length() > 0) {
            return cached;
        }
        synchronized (sessionVideoCache) {
            cached = sessionVideoCache.get(item.getId());
            if (cached != null && cached.exists() && cached.length() > 0) {
                return cached;
            }
            File tempVideo = new File(getCacheDir(), ".fast_vid_" + item.getId() + ".mp4");
            synchronized (MediaViewerActivity.this) {
                tempVideoFiles.add(tempVideo);
            }
            try (BufferedOutputStream bos = new BufferedOutputStream(new FileOutputStream(tempVideo), 131072)) {
                CryptoManager.decryptFileToStream(encryptedFile, bos, secretKey);
            }
            sessionVideoCache.put(item.getId(), tempVideo);
            return tempVideo;
        }
    }

    private void returnToVaultGrid() {
        isReturningToVaultGrid = true;
        wipeTemporaryResources();
        finish();
    }

    private synchronized void wipeTemporaryResources() {
        uiHandler.removeCallbacksAndMessages(null);
        sessionVideoCache.clear();
        for (File temp : tempVideoFiles) {
            if (temp != null && temp.exists()) {
                try (RandomAccessFile raf = new RandomAccessFile(temp, "rws")) {
                    long scrubLen = Math.min(temp.length(), 65536);
                    byte[] zeros = new byte[(int) scrubLen];
                    raf.seek(0);
                    raf.write(zeros);
                } catch (Exception ignored) {
                }
                temp.delete();
            }
        }
        tempVideoFiles.clear();
    }

    @Override
    protected void onStop() {
        super.onStop();
        wipeTemporaryResources();
        if (!isReturningToVaultGrid && !isChangingConfigurations()) {
            VaultSession.getInstance().clearSession();
            finish();
        }
    }

    @Override
    protected void onDestroy() {
        wipeTemporaryResources();
        if (decryptExecutor != null) {
            decryptExecutor.shutdownNow();
        }
        super.onDestroy();
    }

    private class ViewerPagerAdapter extends RecyclerView.Adapter<ViewerPagerAdapter.PageViewHolder> {

        private final File vaultDir;
        private final SecretKey secretKey;

        ViewerPagerAdapter(File vaultDir, SecretKey secretKey) {
            this.vaultDir = vaultDir;
            this.secretKey = secretKey;
        }

        @NonNull
        @Override
        public PageViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
            FrameLayout root = new FrameLayout(parent.getContext());
            root.setLayoutParams(new ViewGroup.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
            ));

            ImageView imageView = new ImageView(parent.getContext());
            imageView.setLayoutParams(new FrameLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
            ));
            imageView.setScaleType(ImageView.ScaleType.FIT_CENTER);

            VideoView videoView = new VideoView(parent.getContext());
            FrameLayout.LayoutParams videoParams = new FrameLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
            );
            videoParams.gravity = Gravity.CENTER;
            videoView.setLayoutParams(videoParams);
            videoView.setVisibility(View.GONE);

            ProgressBar progressBar = new ProgressBar(parent.getContext());
            FrameLayout.LayoutParams pbParams = new FrameLayout.LayoutParams(108, 108);
            pbParams.gravity = Gravity.CENTER;
            progressBar.setLayoutParams(pbParams);

            // 1 clique na foto ou no vídeo esconde/mostra as setas e a barra superior imediatamente
            View.OnClickListener singleTapToggle = v -> toggleControlsVisibility();
            root.setOnClickListener(singleTapToggle);
            imageView.setOnClickListener(singleTapToggle);
            videoView.setOnClickListener(singleTapToggle);

            root.addView(imageView);
            root.addView(videoView);
            root.addView(progressBar);

            return new PageViewHolder(root, imageView, videoView, progressBar);
        }

        @Override
        public void onBindViewHolder(@NonNull PageViewHolder holder, int position) {
            MediaItem item = mediaList.get(position);
            holder.imageView.setImageBitmap(null);
            holder.imageView.setVisibility(View.GONE);
            holder.videoView.setVisibility(View.GONE);
            holder.progressBar.setVisibility(View.VISIBLE);

            File encryptedFile = new File(vaultDir, item.getEncryptedFileName());

            if (!item.isVideo()) {
                decryptExecutor.execute(() -> {
                    byte[] decryptedBytes = null;
                    try {
                        decryptedBytes = CryptoManager.decryptFileToBytes(encryptedFile, secretKey);
                        DisplayMetrics metrics = getResources().getDisplayMetrics();
                        int maxW = Math.max(metrics.widthPixels, 1920);
                        int maxH = Math.max(metrics.heightPixels, 1920);

                        BitmapFactory.Options bounds = new BitmapFactory.Options();
                        bounds.inJustDecodeBounds = true;
                        BitmapFactory.decodeByteArray(decryptedBytes, 0, decryptedBytes.length, bounds);

                        BitmapFactory.Options opts = new BitmapFactory.Options();
                        opts.inSampleSize = CryptoManager.calculateInSampleSize(bounds, maxW, maxH);
                        opts.inPreferredConfig = Bitmap.Config.ARGB_8888;

                        final Bitmap bmp = BitmapFactory.decodeByteArray(decryptedBytes, 0, decryptedBytes.length, opts);
                        runOnUiThread(() -> {
                            holder.progressBar.setVisibility(View.GONE);
                            holder.imageView.setVisibility(View.VISIBLE);
                            holder.imageView.setImageBitmap(bmp);
                        });
                    } catch (Exception ignored) {
                    } finally {
                        if (decryptedBytes != null) {
                            Arrays.fill(decryptedBytes, (byte) 0);
                        }
                    }
                });
            } else {
                // Exibe miniatura instantânea enquanto prepara o buffer do vídeo em milissegundos
                decryptExecutor.execute(() -> {
                    try {
                        final Bitmap quickPoster = CryptoManager.decryptThumbnailInMemory(
                                MediaViewerActivity.this,
                                encryptedFile,
                                true,
                                480,
                                secretKey
                        );
                        if (quickPoster != null) {
                            runOnUiThread(() -> {
                                if (holder.videoView.getVisibility() != View.VISIBLE) {
                                    holder.imageView.setVisibility(View.VISIBLE);
                                    holder.imageView.setImageBitmap(quickPoster);
                                }
                            });
                        }

                        final File readyVideo = getOrDecryptFastVideoFile(item, encryptedFile, secretKey);
                        runOnUiThread(() -> {
                            holder.videoView.setVisibility(View.VISIBLE);
                            MediaController mc = new MediaController(MediaViewerActivity.this);
                            mc.setAnchorView(holder.videoView);
                            holder.videoView.setMediaController(mc);
                            holder.videoView.setVideoURI(Uri.fromFile(readyVideo));
                            holder.videoView.setOnPreparedListener(mp -> {
                                holder.progressBar.setVisibility(View.GONE);
                                holder.imageView.setVisibility(View.GONE);
                                mp.setVideoScalingMode(android.media.MediaPlayer.VIDEO_SCALING_MODE_SCALE_TO_FIT);
                                if (holder.getBindingAdapterPosition() == viewPagerMedia.getCurrentItem()) {
                                    holder.videoView.start();
                                    scheduleAutoHideControls();
                                } else {
                                    holder.videoView.pause();
                                    mp.setVolume(0f, 0f);
                                }
                            });
                        });
                    } catch (Exception ignored) {
                    }
                });
            }
        }

        @Override
        public int getItemCount() {
            return mediaList.size();
        }

        class PageViewHolder extends RecyclerView.ViewHolder {
            final ImageView imageView;
            final VideoView videoView;
            final ProgressBar progressBar;

            PageViewHolder(@NonNull View itemView, ImageView imageView, VideoView videoView, ProgressBar progressBar) {
                super(itemView);
                this.imageView = imageView;
                this.videoView = videoView;
                this.progressBar = progressBar;
            }
        }
    }
}
