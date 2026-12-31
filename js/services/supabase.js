import { SUPABASE_URL, SUPABASE_ANON_KEY } from "../config.js";

// window.supabase is provided by the CDN script in index.html
if (!window.supabase) throw new Error("The Supabase library did not load. Check your connection and reload.");

export const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
