// Wings, shelves and books for the signed-in person. Errors are thrown so screens can show them.
import { supabase } from "./supabase.js";

function check({ data, error }) {
    if (error) throw new Error(error.message);
    return data;
}

export const libraryService = {
    async getWings() {
        return check(await supabase.from("wings").select("*").order("name"));
    },
    async createWing(name) {
        return check(await supabase.from("wings").insert({ name }).select().single());
    },
    async getShelvesByWing(wingId) {
        return check(await supabase.from("shelves").select("*").eq("wing_id", wingId).order("name"));
    },
    async getBooksByShelf(shelfId) {
        return check(await supabase.from("books").select("*").eq("shelf_id", shelfId).is("deleted_at", null).order("title"));
    }
};
