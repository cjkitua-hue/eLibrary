// dashboard.js
// Main hub UI for the Virtual Library system
// Responsible for rendering Wings, Shelves, Books overview and routing user actions

export default class Dashboard {
  constructor({ container, libraryService, eventBus }) {
    this.container = container;
    this.libraryService = libraryService;
    this.eventBus = eventBus;

    this.state = {
      wings: [],
      activeWingId: null,
      activeShelfId: null,
      shelves: [],
      books: [],
      searchQuery: ""
    };

    this.init();
  }

  init() {
    this.container.classList.add("dashboard");

    this.container.innerHTML = `
      <div class="dashboard-header">
        <h2>Virtual Library</h2>
        <input class="search-input" type="search" aria-label="Filter books on this shelf by title" placeholder="Filter this shelf by title..." />
      </div>

      <form class="new-wing">
        <input name="name" aria-label="New wing name" placeholder="New wing name" maxlength="80" required />
        <button type="submit">Add wing</button>
      </form>
      <p class="status" role="status" aria-live="polite"></p>

      <div class="dashboard-body">
        <div class="wings-panel"></div>
        <div class="shelves-panel"></div>
        <div class="books-panel"></div>
      </div>

    `;

    this.bindElements();
    this.attachEvents();
    this.loadInitialData();
  }

  bindElements() {
    this.searchInput = this.container.querySelector(".search-input");

    this.wingsPanel = this.container.querySelector(".wings-panel");
    this.shelvesPanel = this.container.querySelector(".shelves-panel");
    this.booksPanel = this.container.querySelector(".books-panel");

    this.wingForm = this.container.querySelector(".new-wing");
    this.statusEl = this.container.querySelector(".status");
  }

  attachEvents() {
    this.searchInput.addEventListener("input", (e) => {
      this.state.searchQuery = e.target.value;
      if (this.state.activeShelfId) this.renderBooks(); // filters the open shelf only
    });

    this.wingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      this.addWing();
    });
  }

  async loadInitialData() {
    await this.run(async () => {
      this.state.wings = await this.libraryService.getWings();
      this.renderWings();
    });
  }

  async run(task) {
    this.statusEl.textContent = "Loading...";
    try {
      await task();
      this.statusEl.textContent = "";
    } catch (error) {
      console.error(error);
      this.statusEl.textContent = `Something went wrong: ${error.message}`;
    }
  }

  async addWing() {
    const input = this.wingForm.elements.name;
    const button = this.wingForm.querySelector("button");
    const name = input.value.trim();
    if (!name) return;
    button.disabled = true;
    await this.run(async () => {
      await this.libraryService.createWing(name);
      input.value = "";
      this.state.wings = await this.libraryService.getWings();
      this.renderWings();
    });
    button.disabled = false;
  }
  /* ---------------- WINGS ---------------- */
  renderWings() {
    this.wingsPanel.innerHTML = "";

    if (!this.state.wings.length) {
      this.wingsPanel.innerHTML = `<p class="empty">No wings yet. Add your first one above.</p>`;
      return;
    }

    this.state.wings.forEach((wing) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "wing-item";
      el.dataset.id = wing.id;
      el.textContent = wing.name;

      el.addEventListener("click", () => this.selectWing(wing.id));

      this.wingsPanel.appendChild(el);
    });
  }

  async selectWing(wingId) {
    this.state.activeWingId = wingId;

    this.shelvesPanel.innerHTML = "";
    this.booksPanel.innerHTML = "";
    await this.run(async () => {
      const shelves = await this.libraryService.getShelvesByWing(wingId);
      if (this.state.activeWingId !== wingId) return; // a later click won
      this.state.shelves = shelves;
      this.state.books = [];
      this.renderShelves();
    });
  }
  /* ---------------- SHELVES ---------------- */
  renderShelves() {
    this.shelvesPanel.innerHTML = "";

    if (!this.state.shelves.length) {
      this.shelvesPanel.innerHTML = `<p class="empty">No shelves in this wing yet.</p>`;
      return;
    }

    this.state.shelves.forEach((shelf) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "shelf-item";
      el.dataset.id = shelf.id;
      el.textContent = shelf.name;

      el.addEventListener("click", () => this.selectShelf(shelf.id));

      this.shelvesPanel.appendChild(el);
    });
  }

  async selectShelf(shelfId) {
    this.state.activeShelfId = shelfId;

    await this.run(async () => {
      const books = await this.libraryService.getBooksByShelf(shelfId);
      if (this.state.activeShelfId !== shelfId) return;
      this.state.books = books;
      this.renderBooks();
    });
  }
  /* ---------------- BOOKS ---------------- */
  renderBooks() {
    this.booksPanel.innerHTML = "";

    let books = this.state.books || [];

    if (this.state.searchQuery) {
      const q = this.state.searchQuery.toLowerCase();
      books = books.filter(b =>
        (b.title || "").toLowerCase().includes(q)
      );
    }

    if (!books.length) {
      this.booksPanel.innerHTML = `<p class="empty">No books found</p>`;
      return;
    }

    books.forEach((book) => {
      const el = document.createElement("div");
      el.className = "book-card";
      el.dataset.id = book.id;

      const title = document.createElement("div");
      title.className = "book-title";
      title.textContent = book.title || "Untitled";
      const meta = document.createElement("div");
      meta.className = "book-meta";
      meta.textContent = book.author || "";
      el.append(title, meta);

      this.booksPanel.appendChild(el);
    });
  }
}
