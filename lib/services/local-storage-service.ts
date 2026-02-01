/**
 * Local file storage service for Smart Docs
 * Files are stored on device only - never uploaded to cloud
 */

import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

const DOCUMENTS_DIR = `${FileSystem.documentDirectory}documents/`;

class LocalStorageService {
  private documentsDir: string = DOCUMENTS_DIR;

  /**
   * Initialize the documents directory
   */
  async initialize(): Promise<void> {
    try {
      const dirInfo = await FileSystem.getInfoAsync(this.documentsDir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(this.documentsDir, { intermediates: true });
      }
    } catch (error) {
      console.error('Failed to initialize documents directory:', error);
    }
  }

  /**
   * Save a file to local storage
   * @param fileUri - Source URI (from camera or gallery)
   * @param documentId - Document UUID
   * @returns Local file path
   */
  async saveFile(fileUri: string, documentId: string): Promise<{
    data: string | null;
    error: string | null;
  }> {
    try {
      await this.initialize();

      // Determine file extension from source URI
      let extension = 'jpg';
      if (fileUri.toLowerCase().includes('.pdf') || fileUri.startsWith('data:application/pdf')) {
        extension = 'pdf';
      } else if (fileUri.toLowerCase().includes('.png')) {
        extension = 'png';
      }

      // Create local file path
      const fileName = `${documentId}.${extension}`;
      const localPath = `${this.documentsDir}${fileName}`;

      // Copy file to local storage
      await FileSystem.copyAsync({
        from: fileUri,
        to: localPath,
      });

      return { data: localPath, error: null };
    } catch (error: any) {
      return { data: null, error: error?.message || 'Failed to save file' };
    }
  }

  /**
   * Get file URI for viewing
   * @param filePath - Local file path
   * @returns URI that can be used in Image/PDF viewer
   */
  getFileUri(filePath: string): string {
    // For local files, the path is already a valid URI
    return filePath;
  }

  /**
   * Delete a file from local storage
   * @param filePath - Local file path
   */
  async deleteFile(filePath: string): Promise<{ error: string | null }> {
    try {
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      if (fileInfo.exists) {
        await FileSystem.deleteAsync(filePath);
      }
      return { error: null };
    } catch (error: any) {
      return { error: error?.message || 'Failed to delete file' };
    }
  }

  /**
   * Check if a file exists
   * @param filePath - Local file path
   */
  async fileExists(filePath: string): Promise<boolean> {
    try {
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      return fileInfo.exists;
    } catch {
      return false;
    }
  }

  /**
   * Get file info (size, existence)
   * @param filePath - Local file path
   */
  async getFileInfo(filePath: string): Promise<{
    exists: boolean;
    size?: number;
    uri?: string;
  }> {
    try {
      const fileInfo = await FileSystem.getInfoAsync(filePath, { size: true });
      return {
        exists: fileInfo.exists,
        size: (fileInfo as any).size,
        uri: fileInfo.uri,
      };
    } catch {
      return { exists: false };
    }
  }

  /**
   * Get total storage used by documents
   */
  async getTotalStorageUsed(): Promise<number> {
    try {
      await this.initialize();
      const files = await FileSystem.readDirectoryAsync(this.documentsDir);
      let totalSize = 0;

      for (const file of files) {
        const filePath = `${this.documentsDir}${file}`;
        const info = await this.getFileInfo(filePath);
        if (info.size) {
          totalSize += info.size;
        }
      }

      return totalSize;
    } catch {
      return 0;
    }
  }

  /**
   * Format bytes to human readable size
   */
  formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }

  /**
   * Get all stored document files
   */
  async getAllFiles(): Promise<string[]> {
    try {
      await this.initialize();
      return await FileSystem.readDirectoryAsync(this.documentsDir);
    } catch {
      return [];
    }
  }

  /**
   * Clear all documents (use with caution)
   */
  async clearAllDocuments(): Promise<{ error: string | null }> {
    try {
      const files = await this.getAllFiles();
      for (const file of files) {
        await FileSystem.deleteAsync(`${this.documentsDir}${file}`);
      }
      return { error: null };
    } catch (error: any) {
      return { error: error?.message || 'Failed to clear documents' };
    }
  }
}

export const localStorageService = new LocalStorageService();
