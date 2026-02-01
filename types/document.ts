/**
 * Document types for Smart Docs
 */

export interface Document {
  id: string;
  user_id: string;
  title: string;
  category?: string;
  file_path: string;  // Local file path stored in database
  file_url?: string;   // Computed URI for viewing (not in DB)
  file_type: 'image' | 'pdf';
  created_at: string;
}

export interface CreateDocumentInput {
  title: string;
  category?: string;
  file_uri: string;
  file_type: 'image' | 'pdf';
}

export interface DocumentFilter {
  category?: string;
  searchQuery?: string;
}

export type FileType = 'image' | 'pdf';
