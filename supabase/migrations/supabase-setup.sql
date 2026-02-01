-- ============================================
-- Smart Docs Database Setup
-- Run this in Supabase SQL Editor
-- ============================================
--
-- NOTE: This project uses LOCAL file storage
-- Files are stored on device using expo-file-system
-- Supabase only stores metadata (title, category, file_path)

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. Create documents table (if not exists)
-- ============================================
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT,
  file_path TEXT NOT NULL,
  file_type TEXT NOT NULL CHECK (file_type IN ('image', 'pdf')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- 2. Handle existing data (migration from file_url to file_path)
-- ============================================

-- Check if file_url column exists and rename it
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'documents' AND column_name = 'file_url'
  ) THEN
    ALTER TABLE documents RENAME COLUMN file_url TO file_path;

    -- Update existing data with placeholder paths
    UPDATE documents
    SET file_path = 'migrated_' || id || CASE
      WHEN file_type = 'pdf' THEN '.pdf'
      ELSE '.jpg'
    END
    WHERE file_path NOT LIKE 'file://';
  END IF;
END $$;

-- ============================================
-- 3. Enable Row Level Security
-- ============================================
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 4. Drop existing policies if any
-- ============================================
DROP POLICY IF EXISTS "Users can view own documents" ON documents;
DROP POLICY IF EXISTS "Users can insert own documents" ON documents;
DROP POLICY IF EXISTS "Users can update own documents" ON documents;
DROP POLICY IF EXISTS "Users can delete own documents" ON documents;

-- ============================================
-- 5. Create RLS policies
-- ============================================
CREATE POLICY "Users can view own documents"
  ON documents FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own documents"
  ON documents FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own documents"
  ON documents FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own documents"
  ON documents FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- 6. Create indexes for performance
-- ============================================
CREATE INDEX IF NOT EXISTS documents_user_id_idx ON documents(user_id);
CREATE INDEX IF NOT EXISTS documents_category_idx ON documents(category);
CREATE INDEX IF NOT EXISTS documents_created_at_idx ON documents(created_at DESC);

-- ============================================
-- 7. Add documentation comments
-- ============================================
COMMENT ON TABLE documents IS 'Document metadata; files stored locally on device';
COMMENT ON COLUMN documents.file_path IS 'Local file path (device storage), not a URL';

-- ============================================
-- Verification Queries (uncomment to check setup)
-- ============================================
-- SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'documents';
-- SELECT * FROM pg_policies WHERE tablename = 'documents';
-- SELECT indexname, indexdef FROM pg_indexes WHERE tablename = 'documents';
