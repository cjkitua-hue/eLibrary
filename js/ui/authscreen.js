import * as auth from "../services/auth.js";

// mode: "signin" | "signup" | "reset" | "newpassword"
const COPY = {
    signin: { title: "Enter your library", button: "Sign in" },
    signup: { title: "Create your library", button: "Create account" },
    reset: { title: "Reset your password", button: "Send reset link" },
    newpassword: { title: "Choose a new password", button: "Save password" }
};

export function renderAuthScreen(container, mode = "signin", { onPasswordSaved } = {}) {
    const needsEmail = mode !== "newpassword";
    const needsPassword = mode !== "reset";
    const fresh = mode === "signup" || mode === "newpassword";

    // Only fixed strings go into this markup
    container.innerHTML = `
      <section class="auth-card surface">
        <h1>Hazina Library</h1>
        <h2>${COPY[mode].title}</h2>
        <form>
          ${needsEmail ? `<label>Email <input name="email" type="email" autocomplete="email" required></label>` : ""}
          ${needsPassword ? `<label>Password <input name="password" type="password" minlength="${fresh ? 8 : 1}"
              autocomplete="${fresh ? "new-password" : "current-password"}" required></label>` : ""}
          <button type="submit">${COPY[mode].button}</button>
        </form>
        <p class="status" role="status" aria-live="polite"></p>
        <nav>
          ${mode !== "signin" && mode !== "newpassword" ? `<button type="button" data-mode="signin">Back to sign in</button>` : ""}
          ${mode === "signin" ? `<button type="button" data-mode="signup">Create an account</button>
                                 <button type="button" data-mode="reset">Forgot password?</button>` : ""}
        </nav>
      </section>`;

    const form = container.querySelector("form");
    const status = container.querySelector(".status");
    const submit = form.querySelector("button");

    container.querySelectorAll("[data-mode]").forEach(button =>
        button.addEventListener("click", () => renderAuthScreen(container, button.dataset.mode)));

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const { email, password } = Object.fromEntries(new FormData(form));
        submit.disabled = true;
        status.textContent = "Please wait…";
        try {
            if (mode === "signin") {
                await auth.signIn(email, password);
                status.textContent = "";
            } else if (mode === "signup") {
                const data = await auth.signUp(email, password);
                status.textContent = data.session ? "" : "Check your email to confirm your account, then sign in.";
            } else if (mode === "reset") {
                await auth.requestPasswordReset(email);
                status.textContent = "If that address has an account, a reset link is on its way.";
            } else {
                await auth.setPassword(password);
                onPasswordSaved?.();
            }
        } catch (error) {
            status.textContent = error.message;
        } finally {
            submit.disabled = false;
        }
    });
}
