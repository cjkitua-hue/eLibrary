// app.js: composition root. Shows sign-in or the library, depending on the session.
import Router from "./core/router.js";
import { Events } from "./core/events.js";
import Dashboard from "./ui/dashboard.js";

const root = document.getElementById("app");

function showFatal(error) {
    console.error(error);
    root.textContent = error.message;
}

async function bootstrap() {
    // Imported here so a failed library download shows a message instead of a blank page
    const [auth, { libraryService }, { renderAuthScreen }] = await Promise.all([
        import("./services/auth.js"),
        import("./services/libraryservice.js"),
        import("./ui/authscreen.js")
    ]);

    let shownFor; // user id, null when signed out, or "recovery"
    let router = null;

    function teardown() {
        router?.destroy();
        router = null;
        root.className = "";
        root.innerHTML = "";
    }

    function showLibrary(user) {
        if (shownFor === user.id) return; // token refreshes must not redraw the screen
        teardown();
        shownFor = user.id;

        const bar = document.createElement("header");
        bar.className = "account-bar";
        const who = document.createElement("span");
        who.textContent = user.email;
        const out = document.createElement("button");
        out.textContent = "Sign out";
        out.addEventListener("click", () => auth.signOut().catch(error => { who.textContent = error.message; }));
        bar.append(who, out);

        const view = document.createElement("main");
        root.append(bar, view);

        router = new Router({
            container: view,
            eventBus: Events,
            views: { dashboard: Dashboard },
            services: { libraryService }
        });
    }

    auth.onAuthChange((event, session) => {
        if (event === "PASSWORD_RECOVERY") {
            teardown();
            shownFor = "recovery";
            renderAuthScreen(root, "newpassword", {
                onPasswordSaved: () => { shownFor = undefined; showLibrary(session.user); }
            });
        } else if (shownFor === "recovery" && session) {
            return;
        } else if (session) {
            showLibrary(session.user);
        } else if (shownFor !== null) {
            teardown(); // removes the previous person's data from the page
            shownFor = null;
            renderAuthScreen(root, "signin");
        }
    });
}

bootstrap().catch(showFatal);
