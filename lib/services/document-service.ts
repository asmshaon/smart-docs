/**
 * Document service for Smart Docs
 * Uses local file storage + Supabase for metadata only
 */

import { supabase } from '@/lib/supabase';
import { localStorageService } from './local-storage-service';
import type { Document, CreateDocumentInput } from '@/types/document';

// Database record type (has file_path)
type DbDocument = Omit<Document, 'file_url'> & { file_path: string };

class DocumentService {
  /**
   * Get all documents for the current user
   */
  async getDocuments(): Promise<{ data: Document[] | null; error: string | null }> {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        return { data: null, error: 'Not authenticated' };
      }

      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        return { data: null, error: error.message };
      }

      // Map file_path to file_url for local files
      const documents = (data as DbDocument[]).map((doc): Document => ({
        ...doc,
        file_url: localStorageService.getFileUri(doc.file_path || ''),
      }));

      return { data: documents, error: null };
    } catch (error) {
      return { data: null, error: 'Failed to fetch documents' };
    }
  }

  /**
   * Get documents by filter (category or search query)
   */
  async getDocumentsByFilter(category?: string, searchQuery?: string): Promise<{
    data: Document[] | null;
    error: string | null;
  }> {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        return { data: null, error: 'Not authenticated' };
      }

      let query = supabase
        .from('documents')
        .select('*')
        .eq('user_id', user.id);

      if (category) {
        query = query.eq('category', category);
      }

      if (searchQuery) {
        query = query.ilike('title', `%${searchQuery}%`);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) {
        return { data: null, error: error.message };
      }

      // Map file_path to file_url for local files
      const documents = (data as DbDocument[]).map((doc): Document => ({
        ...doc,
        file_url: localStorageService.getFileUri(doc.file_path || ''),
      }));

      return { data: documents, error: null };
    } catch (error) {
      return { data: null, error: 'Failed to fetch documents' };
    }
  }

  /**
   * Get a single document by ID
   */
  async getDocumentById(id: string): Promise<{ data: Document | null; error: string | null }> {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        return { data: null, error: 'Not authenticated' };
      }

      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .single();

      if (error) {
        return { data: null, error: error.message };
      }

      const dbDoc = data as DbDocument;
      // Map file_path to file_url for local files
      const doc: Document = {
        ...dbDoc,
        file_url: localStorageService.getFileUri(dbDoc.file_path || ''),
      };

      return { data: doc, error: null };
    } catch (error) {
      return { data: null, error: 'Failed to fetch document' };
    }
  }

  /**
   * Save file to local storage
   */
  async saveFileToLocal(
    fileUri: string,
    documentId: string
  ): Promise<{ data: string | null; error: string | null }> {
    return await localStorageService.saveFile(fileUri, documentId);
  }

  /**
   * Create a new document
   */
  async createDocument(input: CreateDocumentInput): Promise<{
    data: Document | null;
    error: string | null;
  }> {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        return { data: null, error: 'Not authenticated' };
      }

      // Step 1: Create document record in DB first (let DB generate UUID)
      const { data: docData, error: dbError } = await supabase
        .from('documents')
        .insert({
          user_id: user.id,
          title: input.title,
          category: input.category,
          file_path: 'pending', // Temporary placeholder
          file_type: input.file_type,
        })
        .select()
        .single();

      if (dbError || !docData) {
        return { data: null, error: dbError?.message || 'Failed to create document record' };
      }

      const documentId = docData.id;

      // Step 2: Save file to local storage with the document ID
      const { data: localPath, error: saveError } = await this.saveFileToLocal(
        input.file_uri,
        documentId
      );

      if (saveError || !localPath) {
        // Clean up the document record if save fails
        await supabase.from('documents').delete().eq('id', documentId);
        return { data: null, error: saveError ?? 'Failed to save file' };
      }

      // Step 3: Update document with the local file path
      const { data: updatedDoc, error: updateError } = await supabase
        .from('documents')
        .update({ file_path: localPath })
        .eq('id', documentId)
        .select()
        .single();

      if (updateError || !updatedDoc) {
        return { data: null, error: updateError?.message || 'Failed to update document' };
      }

      const dbDoc = updatedDoc as DbDocument;
      const doc: Document = {
        ...dbDoc,
        file_url: localStorageService.getFileUri(localPath),
      };

      return { data: doc, error: null };
    } catch (error: any) {
      return { data: null, error: error?.message || 'Failed to create document' };
    }
  }

  /**
   * Update a document (category, title, etc.)
   */
  async updateDocument(
    id: string,
    updates: Partial<Pick<Document, 'title' | 'category'>>
  ): Promise<{ data: Document | null; error: string | null }> {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        return { data: null, error: 'Not authenticated' };
      }

      const { data, error } = await supabase
        .from('documents')
        .update(updates)
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) {
        return { data: null, error: error.message };
      }

      const dbDoc = data as DbDocument;
      const doc: Document = {
        ...dbDoc,
        file_url: localStorageService.getFileUri(dbDoc.file_path || ''),
      };

      return { data: doc, error: null };
    } catch (error) {
      return { data: null, error: 'Failed to update document' };
    }
  }

  /**
   * Delete a document
   */
  async deleteDocument(id: string): Promise<{ error: string | null }> {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        return { error: 'Not authenticated' };
      }

      // Get document to get file path
      const { data: document } = await supabase
        .from('documents')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .single();

      if (!document) {
        return { error: 'Document not found' };
      }

      // Delete from database
      const { error: dbError } = await supabase
        .from('documents')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (dbError) {
        return { error: dbError.message };
      }

      // Delete file from local storage
      if (document.file_path) {
        await localStorageService.deleteFile(document.file_path);
      }

      return { error: null };
    } catch (error) {
      return { error: 'Failed to delete document' };
    }
  }

  /**
   * Check if file exists locally
   */
  async fileExists(filePath: string): Promise<boolean> {
    return await localStorageService.fileExists(filePath);
  }

  /**
   * Get file info
   */
  async getFileInfo(filePath: string): Promise<{
    exists: boolean;
    size?: number;
    uri?: string;
  }> {
    return await localStorageService.getFileInfo(filePath);
  }

  /**
   * Get total storage used
   */
  async getTotalStorageUsed(): Promise<number> {
    return await localStorageService.getTotalStorageUsed();
  }

  /**
   * Format bytes to human readable
   */
  formatBytes(bytes: number): string {
    return localStorageService.formatBytes(bytes);
  }
}

export const documentService = new DocumentService();
