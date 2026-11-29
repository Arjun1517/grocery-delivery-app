package com.groceryapp.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.nio.file.*;
import java.util.*;
import java.util.UUID;

@Service
public class FileStorageService {

    @Value("${file.upload.dir:}")
    private String uploadDirConfig;

    @Value("${file.upload.max-size:10485760}")
    private long maxFileSize;

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "gif", "webp");
    private static final Set<String> ALLOWED_MIME_TYPES = Set.of(
            "image/jpeg", "image/png", "image/gif", "image/webp"
    );

    public FileStorageService() {
    }

    private String getUploadPath() {
        if (uploadDirConfig != null && !uploadDirConfig.isEmpty()) {
            return uploadDirConfig;
        }
        // Default: use current working directory + uploads
        return System.getProperty("user.dir") + File.separator + "uploads";
    }

    /**
     * Store an uploaded file and return the relative path
     */
    public String storeFile(MultipartFile file) throws IOException {
        validateFile(file);
        createUploadDirectoryIfNotExists();

        String fileName = generateFileName(file.getOriginalFilename());
        String uploadPath = getUploadPath();
        Path targetLocation = Paths.get(uploadPath).toAbsolutePath().normalize().resolve(fileName);

        try (InputStream is = file.getInputStream()) {
            Files.copy(is, targetLocation, StandardCopyOption.REPLACE_EXISTING);
        }

        return "/uploads/" + fileName;
    }

    /**
     * Store multiple files and return list of relative paths
     */
    public List<String> storeFiles(MultipartFile[] files) throws IOException {
        List<String> filePaths = new ArrayList<>();
        if (files == null || files.length == 0) {
            return filePaths;
        }

        for (MultipartFile file : files) {
            if (!file.isEmpty()) {
                filePaths.add(storeFile(file));
            }
        }
        return filePaths;
    }

    /**
     * Delete a file by its relative path
     */
    public void deleteFile(String filePath) throws IOException {
        if (filePath == null || filePath.isEmpty() || filePath.startsWith("http")) {
            return; // Don't delete remote URLs
        }

        String uploadPath = getUploadPath();
        Path file = Paths.get(uploadPath).toAbsolutePath().normalize()
                .resolve(filePath.replace("/uploads/", ""));

        if (Files.exists(file)) {
            Files.delete(file);
        }
    }

    /**
     * Load file as bytes
     */
    public byte[] loadFile(String fileName) throws IOException {
        String uploadPath = getUploadPath();
        Path file = Paths.get(uploadPath).toAbsolutePath().normalize().resolve(fileName);
        if (!Files.exists(file)) {
            throw new FileNotFoundException("File not found: " + fileName);
        }
        return Files.readAllBytes(file);
    }

    /**
     * Check if file exists
     */
    public boolean fileExists(String filePath) {
        if (filePath == null || filePath.isEmpty()) {
            return false;
        }

        String uploadPath = getUploadPath();
        String fileName = filePath.replace("/uploads/", "");
        Path file = Paths.get(uploadPath).toAbsolutePath().normalize().resolve(fileName);
        return Files.exists(file);
    }

    private void validateFile(MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            throw new IOException("File is empty");
        }

        if (file.getSize() > maxFileSize) {
            throw new IOException("File size exceeds maximum limit of " + maxFileSize + " bytes");
        }

        String originalFileName = file.getOriginalFilename();
        if (originalFileName == null || originalFileName.isEmpty()) {
            throw new IOException("Invalid file name");
        }

        String fileExtension = getFileExtension(originalFileName).toLowerCase();
        if (!ALLOWED_EXTENSIONS.contains(fileExtension)) {
            throw new IOException("File type not allowed. Only images are supported: " + String.join(", ", ALLOWED_EXTENSIONS));
        }

        String contentType = file.getContentType();
        if (contentType != null && !ALLOWED_MIME_TYPES.contains(contentType)) {
            throw new IOException("Invalid MIME type: " + contentType);
        }
    }

    private String getFileExtension(String fileName) {
        int lastIndex = fileName.lastIndexOf('.');
        if (lastIndex > 0) {
            return fileName.substring(lastIndex + 1);
        }
        return "";
    }

    private String generateFileName(String originalFileName) {
        String fileExtension = getFileExtension(originalFileName);
        String uniqueName = UUID.randomUUID().toString();
        return uniqueName + "." + fileExtension;
    }

    private void createUploadDirectoryIfNotExists() throws IOException {
        String uploadPath = getUploadPath();
        Path uploadPathObj = Paths.get(uploadPath).toAbsolutePath().normalize();
        if (!Files.exists(uploadPathObj)) {
            Files.createDirectories(uploadPathObj);
        }
    }

    public String getUploadDir() {
        return getUploadPath();
    }

    public void setUploadDir(String uploadDir) {
        // This is kept for backwards compatibility but won't override the config
    }
}
