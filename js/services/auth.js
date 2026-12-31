import { supabase } from "./supabase.js";

const here = () => window.location.origin + window.location.pathname;

function check({ data, error }) {
    if (error) throw new Error(error.message);
    return data;
}

export const signIn = async (email, password) => check(await supabase.auth.signInWithPassword({ email, password }));
export const signUp = async (email, password) =>
    check(await supabase.auth.signUp({ email, password, options: { emailRedirectTo: here() } }));
export const signOut = async () => check(await supabase.auth.signOut());
export const requestPasswordReset = async (email) =>
    check(await supabase.auth.resetPasswordForEmail(email, { redirectTo: here() }));
export const setPassword = async (password) => check(await supabase.auth.updateUser({ password }));
export const onAuthChange = (handler) => supabase.auth.onAuthStateChange(handler);
