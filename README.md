# Hazina Library

## Status (Phase 2: foundation)
Works: sign up, sign in, sign out, password reset, per-user data rules, listing wings, shelves and books, adding a wing.
Not connected yet: shelf and book management and uploads (Phase 3), reader (Phase 4), notes, highlights, search (Phase 5).
`reader.js`, `notespanel.js`, `bookshelf.js` and `acquisition.js` are kept for those phases and are not loaded.
The "Recently Opened" strip was removed from the dashboard (it never received events); it returns with the reader.

## Set up
1. Supabase SQL Editor: run `supabase/migrations/001_foundation.sql` once.
2. Authentication > URL Configuration: add the address you serve the app from (for local use `http://localhost:8000/`)
   as the Site URL and as a redirect URL. Without this, email links point to the wrong place.
3. In this folder run `python3 -m http.server 8000` and open http://localhost:8000/ (opening the file directly will not work).
4. Create your account. If the library is only for you, then turn off new sign-ups in the Authentication settings.

## Configuration
There are no environment variables. `js/config.js` holds `SUPABASE_URL` and `SUPABASE_ANON_KEY` (public by design).
Never add the `service_role` key.

## Deploying
Any static host works (the folder has no build step). Add the hosted address in step 2.

## Database changes in 001
- `user_id` on every table, Row Level Security for signed-in owners only, no access for signed-out visitors.
- New: `highlights`, `bookmarks`, `note_tags`, `user_preferences`.
- `books` gains description, file_type, file_path, cover_path, file_size, current_page, reading_status, deleted_at.
  Progress stays on `books`; `file_url` and `cover_image_url` are no longer written.
- `notes` gains title, cfi, page, highlight_id. Deleting a book no longer deletes its notes.
- A wing with shelves, or a shelf with books, cannot be deleted.
- Buckets `books` (50 MB, EPUB/PDF) and `covers` (5 MB, JPEG/PNG/WebP) are private, one folder per user.

## Check on your project
1. Create two accounts (two email addresses). Add a wing in each; neither should see the other's.
2. Sign out, sign in and refresh: your wing is still there.
3. Try "Forgot password?" and confirm the link opens the new-password form.

`supabase/tests/isolation_test.sql` is for a local test database only. Do not run it on your project.

