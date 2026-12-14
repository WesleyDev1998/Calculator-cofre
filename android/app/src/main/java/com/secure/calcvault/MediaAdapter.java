package com.secure.calcvault;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.os.Handler;
import android.os.Looper;
import android.util.LruCache;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import java.io.File;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import javax.crypto.SecretKey;

public class MediaAdapter extends RecyclerView.Adapter<MediaAdapter.MediaViewHolder> {

    public interface OnMediaClickListener {
        void onMediaClick(int position, MediaItem item);
        void onSelectionChanged(int selectedCount, boolean inSelectionMode);
    }

    private final Context context;
    private final List<MediaItem> mediaList;
    private final File vaultDirectory;
    private final SecretKey secretKey;
    private final OnMediaClickListener listener;

    private final LruCache<String, Bitmap> memoryCache;
    private final ExecutorService executorService;
    private final Handler mainHandler;

    private boolean selectionMode = false;
    private final Set<String> selectedIds = new HashSet<>();

    public MediaAdapter(Context context, List<MediaItem> mediaList, File vaultDirectory,
                        SecretKey secretKey, OnMediaClickListener listener) {
        this.context = context;
        this.mediaList = mediaList;
        this.vaultDirectory = vaultDirectory;
        this.secretKey = secretKey;
        this.listener = listener;

        this.executorService = Executors.newFixedThreadPool(4);
        this.mainHandler = new Handler(Looper.getMainLooper());

        final int maxMemory = (int) (Runtime.getRuntime().maxMemory() / 1024);
        final int cacheSize = maxMemory / 6;
        this.memoryCache = new LruCache<String, Bitmap>(cacheSize) {
            @Override
            protected int sizeOf(String key, Bitmap bitmap) {
                return bitmap.getByteCount() / 1024;
            }
        };
    }

    public boolean isSelectionMode() {
        return selectionMode;
    }

    public void setSelectionMode(boolean enabled) {
        this.selectionMode = enabled;
        if (!enabled) {
            selectedIds.clear();
        }
        notifyDataSetChanged();
        if (listener != null) {
            listener.onSelectionChanged(selectedIds.size(), selectionMode);
        }
    }

    public void toggleSelectAll() {
        if (!selectionMode) {
            selectionMode = true;
        }
        if (selectedIds.size() == mediaList.size()) {
            selectedIds.clear();
        } else {
            for (MediaItem item : mediaList) {
                selectedIds.add(item.getId());
            }
        }
        notifyDataSetChanged();
        if (listener != null) {
            listener.onSelectionChanged(selectedIds.size(), selectionMode);
        }
    }

    public List<MediaItem> getSelectedItems() {
        List<MediaItem> selected = new ArrayList<>();
        for (MediaItem item : mediaList) {
            if (selectedIds.contains(item.getId())) {
                selected.add(item);
            }
        }
        return selected;
    }

    private void toggleItemSelection(MediaItem item, int position) {
        if (selectedIds.contains(item.getId())) {
            selectedIds.remove(item.getId());
        } else {
            selectedIds.add(item.getId());
        }
        notifyItemChanged(position);
        if (listener != null) {
            listener.onSelectionChanged(selectedIds.size(), selectionMode);
        }
    }

    @NonNull
    @Override
    public MediaViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(context).inflate(R.layout.item_vault_media, parent, false);
        return new MediaViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull MediaViewHolder holder, int position) {
        MediaItem item = mediaList.get(position);
        holder.tvMediaName.setText(item.getOriginalName());
        holder.videoBadge.setVisibility(item.isVideo() ? View.VISIBLE : View.GONE);

        boolean isSelected = selectedIds.contains(item.getId());
        holder.selectionOverlay.setVisibility(isSelected ? View.VISIBLE : View.GONE);
        if (selectionMode) {
            holder.tvSelectionBadge.setVisibility(View.VISIBLE);
            holder.tvSelectionBadge.setText(isSelected ? "✓" : "");
            holder.tvSelectionBadge.setBackgroundColor(isSelected ? Color.parseColor("#FF7425") : Color.parseColor("#9918181C"));
        } else {
            holder.tvSelectionBadge.setVisibility(View.GONE);
        }

        holder.ivThumbnail.setTag(item.getId());
        holder.ivThumbnail.setImageBitmap(null);

        Bitmap cachedBitmap = memoryCache.get(item.getId());
        if (cachedBitmap != null && !cachedBitmap.isRecycled()) {
            holder.ivThumbnail.setImageBitmap(cachedBitmap);
        } else {
            executorService.execute(() -> {
                File encryptedFile = new File(vaultDirectory, item.getEncryptedFileName());
                Bitmap thumb = CryptoManager.decryptThumbnailInMemory(
                        context, encryptedFile, item.isVideo(), 280, secretKey
                );

                if (thumb != null) {
                    memoryCache.put(item.getId(), thumb);
                    mainHandler.post(() -> {
                        if (item.getId().equals(holder.ivThumbnail.getTag())) {
                            holder.ivThumbnail.setImageBitmap(thumb);
                        }
                    });
                }
            });
        }

        holder.itemView.setOnClickListener(v -> {
            int currentPos = holder.getBindingAdapterPosition();
            if (currentPos == RecyclerView.NO_POSITION) {
                return;
            }
            MediaItem currentItem = mediaList.get(currentPos);
            if (selectionMode) {
                toggleItemSelection(currentItem, currentPos);
            } else if (listener != null) {
                listener.onMediaClick(currentPos, currentItem);
            }
        });

        holder.itemView.setOnLongClickListener(v -> {
            int currentPos = holder.getBindingAdapterPosition();
            if (currentPos == RecyclerView.NO_POSITION) {
                return true;
            }
            MediaItem currentItem = mediaList.get(currentPos);
            if (!selectionMode) {
                selectionMode = true;
                selectedIds.add(currentItem.getId());
                notifyDataSetChanged();
                if (listener != null) {
                    listener.onSelectionChanged(selectedIds.size(), true);
                }
            } else {
                toggleItemSelection(currentItem, currentPos);
            }
            return true;
        });
    }

    @Override
    public int getItemCount() {
        return mediaList.size();
    }

    public void releaseMemory() {
        executorService.shutdownNow();
        memoryCache.evictAll();
    }

    static class MediaViewHolder extends RecyclerView.ViewHolder {
        final ImageView ivThumbnail;
        final View selectionOverlay;
        final TextView tvSelectionBadge;
        final LinearLayout videoBadge;
        final TextView tvMediaName;

        MediaViewHolder(@NonNull View itemView) {
            super(itemView);
            ivThumbnail = itemView.findViewById(R.id.ivThumbnail);
            selectionOverlay = itemView.findViewById(R.id.selectionOverlay);
            tvSelectionBadge = itemView.findViewById(R.id.tvSelectionBadge);
            videoBadge = itemView.findViewById(R.id.videoBadge);
            tvMediaName = itemView.findViewById(R.id.tvMediaName);
        }
    }
}
