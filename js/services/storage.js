// =========================
// SUPABASE STORAGE LAYER
// Raw data access only
// =========================
import { supabase } from "./supabase.js";
export { supabase };
// =========================
// ERROR HANDLER (internal)
// =========================
function handleError(context, error) {
    console.error(`[Storage:${context}]`, error);
    return null;
}
// =========================
// LIBRARY STRUCTURE
// =========================
export async function getLibraryHierarchy() {
    const { data, error } = await supabase
        .from("wings")
        .select(`
            id,
            name,
            description,
            shelves (
                id,
                name,
                books (
                    id,
                    title,
                    author,
                    cover_image_url,
                    file_url,
                    file_type,
                    progress_percentage,
                    file_path,
                    cover_path
                )
            )
        `);

    if (error) return handleError("getLibraryHierarchy", error);

    return data || [];
}
// =========================
// SHELVES
// =========================
export async function getShelves() {
    const { data, error } = await supabase
        .from("shelves")
        .select("id, name, wing_id");

    if (error) return handleError("getShelves", error);

    return data || [];
}
// =========================
// BOOKS
// =========================
export async function getBookDetails(bookId) {
    const bookReq = supabase
        .from("books")
        .select("*")
        .eq("id", bookId)
        .single();

    const notesReq = supabase
        .from("notes")
        .select("*")
        .eq("book_id", bookId)
        .order("created_at", { ascending: false });

    const [bookRes, notesRes] = await Promise.all([bookReq, notesReq]);

    if (bookRes.error) return handleError("getBookDetails(book)", bookRes.error);
    if (notesRes.error) return handleError("getBookDetails(notes)", notesRes.error);

    return {
        book: bookRes.data,
        notes: notesRes.data || []
    };
}
// =========================
// BOOK WRITE OPERATIONS
// =========================
export async function insertBook(book) {
    const { data, error } = await supabase
        .from("books")
        .insert([book])
        .select()
        .single();

    if (error) return handleError("insertBook", error);

    return data;
}

export async function updateBookProgress(bookId, cfi, percentage) {
    const { error } = await supabase
        .from("books")
        .update({
            current_location_cfi: cfi,
            progress_percentage: percentage,
            last_read_at: new Date().toISOString()
        })
        .eq("id", bookId);

    if (error) return handleError("updateBookProgress", error);
    return true;
}

export async function markBookAsTBR(bookId, value = true) {
    const { error } = await supabase
        .from("books")
        .update({ is_tbr: value })
        .eq("id", bookId);

    if (error) return handleError("markBookAsTBR", error);
    return true;
}
// =========================
// NOTES
// =========================
export async function createNote({ bookId, content, chapterRef = "General", cfi = null }) {
    const { data, error } = await supabase
        .from("notes")
        .insert([
            {
                book_id: bookId,
                content,
                chapter_reference: chapterRef,
                cfi
            }
        ])
        .select()
        .single();

    if (error) return handleError("createNote", error);

    return data;
}
// =========================
// FILE UPLOADS
// =========================
// Buckets are private. Each file goes in the owner's folder and the path is returned.
export async function uploadFile(bucket, file) {
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError) return handleError("uploadFile", authError);

    const fileExt = file.name.split(".").pop().toLowerCase();
    const path = `${auth.user.id}/${crypto.randomUUID()}.${fileExt}`;

    const { error } = await supabase.storage
        .from(bucket)
        .upload(path, file, { cacheControl: "3600", upsert: false });

    if (error) return handleError("uploadFile", error);

    return path;
}

// Short-lived link for opening a private file
export async function getFileUrl(bucket, path, seconds = 3600) {
    const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, seconds);

    if (error) return handleError("getFileUrl", error);

    return data.signedUrl;
}
