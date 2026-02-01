- ❌ No expiry logic
- ✅ Document storage (DB + file storage)
- ✅ Upload or take photo
- ✅ React Native + Expo
- ✅ Supabase (free tier friendly)
- ✅ Zero initial cost

````md
# 📄 CLAUDE.md — My Personal Docs (Personal Document Vault)

## 1. Project Overview

This project is a **Personal Document Vault** mobile application.

The app allows users to:

- Upload and store important personal documents
- Take photos of documents using the camera
- Securely access documents anytime from their phone

The app is focused on **secure storage and easy access**, not reminders or expiry tracking.

Primary goal:

> Build a **simple, secure, zero-cost MVP** using free tools.

---

## 2. Platforms

- 📱 Android (primary)
- 📱 iOS
- 🌐 Web may be added later

Mobile-first is the priority.

---

## 3. Tech Stack (Fixed)

### Frontend

- React Native
- Expo (Managed workflow)
- TypeScript

### Backend

- Supabase (Free tier)
  - PostgreSQL (metadata)
  - Supabase Storage (files)
  - Supabase Auth (email + password)

No custom backend server required.

---

## 4. MVP Scope (STRICT)

### ✅ Features to Build

#### Authentication

- Email + password signup/login
- Supabase Auth
- One account = one private document vault

---

#### Document Upload

Users can:

- Upload documents from device
- Take photos using camera
- Store files securely in Supabase Storage

Supported examples:

- Passport
- Birth certificate
- Educational certificates
- Land documents
- Official papers

---

#### Document Metadata

Each document record must store:

- `title` (e.g. Passport, SSC Certificate)
- `category` (optional)
- `file_url`
- `file_type` (image / pdf)
- `created_at`

No expiry date logic.

---

#### Document Listing

- List all uploaded documents
- View document preview
- Download or view full file

---

#### Search

- Search by document title
- Search by category

---

### ❌ Explicitly Out of Scope (v1)

- Expiry or reminders
- OCR / AI scanning
- Sharing with others
- Family accounts
- Payments / subscriptions
- Admin panel
- Encryption beyond Supabase defaults
- Desktop app

Ship simple and secure.

---

## 5. Database Schema (Supabase)

### Table: documents

```sql
id uuid primary key default gen_random_uuid()
user_id uuid references auth.users(id) on delete cascade
title text not null
category text
file_path text not null
file_type text
created_at timestamp with time zone default now()
```
````

---

## 6. Security Rules (Very Important)

### Row Level Security (RLS)

- Users can only read/write their own documents
- `user_id = auth.uid()`

---

## 7. Frontend Architecture Rules

- Use functional components
- Keep UI simple and boring
- Supabase client in a single service file
- No business logic inside UI components

Suggested structure:

```
src/
 ├─ screens/
 ├─ components/
 ├─ services/
 │   └─ supabase.ts
 ├─ hooks/
 └─ utils/
```

---

## 8. Camera & File Handling

- Use Expo Camera for taking photos
- Use Expo Image Picker for gallery uploads
- Compress images before upload
- Upload directly to Supabase Storage

---

## 9. UI / UX Guidelines

- Clean and minimal
- Clear document cards
- Icons for document type
- Simple upload flow

This is a **utility app**, not a design showcase.

---

## 10. Environment Variables

Frontend must use:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

Never expose service-role keys in client code.

---

## 11. Deployment Goals

- Android first (Play Store)
- iOS via TestFlight
- Supabase free tier only
- No paid infrastructure in v1

---

## 12. Success Criteria (v1)

The project is successful if:

- User can sign up & log in
- User can upload documents
- Files are stored securely
- User can view and download their documents
- App is stable and deployed

Nothing else matters for v1.

---

## 13. AI Agent Instructions

When building:

- Prefer simple solutions
- Avoid premature optimization
- Avoid unnecessary abstractions
- Security > features
- Shipping > perfection
