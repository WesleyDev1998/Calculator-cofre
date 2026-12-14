package com.secure.calcvault;

public class MediaItem {

    private final String id;
    private final String encryptedFileName;
    private final String originalName;
    private final String mimeType;
    private final long timestamp;
    private final String albumId;
    private final String albumName;
    private final String originalRelativePath;

    public MediaItem(String id, String encryptedFileName, String originalName, String mimeType, long timestamp) {
        this(id, encryptedFileName, originalName, mimeType, timestamp, "", "", "");
    }

    public MediaItem(String id, String encryptedFileName, String originalName, String mimeType, long timestamp, String albumId, String albumName, String originalRelativePath) {
        this.id = id;
        this.encryptedFileName = encryptedFileName;
        this.originalName = originalName;
        this.mimeType = mimeType;
        this.timestamp = timestamp;
        this.albumId = albumId == null ? "" : albumId;
        this.albumName = albumName == null ? "" : albumName;
        this.originalRelativePath = originalRelativePath == null ? "" : originalRelativePath;
    }

    public String getId() {
        return id;
    }

    public String getEncryptedFileName() {
        return encryptedFileName;
    }

    public String getOriginalName() {
        return originalName;
    }

    public String getMimeType() {
        return mimeType;
    }

    public long getTimestamp() {
        return timestamp;
    }

    public String getAlbumId() { return albumId; }
    public String getAlbumName() { return albumName; }
    public String getOriginalRelativePath() { return originalRelativePath; }

    public boolean isVideo() {
        return mimeType != null && mimeType.startsWith("video/");
    }
}
