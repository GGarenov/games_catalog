let allGames = [];

// ── Fetch game data ──────────────────────────────────────────────
async function loadGames() {
  try {
    const res = await fetch("data/games.json");
    allGames = await res.json();
    return allGames;
  } catch (err) {
    console.error("Could not load games.json:", err);
    return [];
  }
}

// ── Build a game card element ─────────────────────────────────────
function buildCard(game, featured = false) {
  const genreClass = "genre-" + game.genre.toLowerCase();
  const downloadBtn = game.steam
    ? `<a href="${game.steam}" class="card-download" target="_blank" rel="noopener noreferrer">Download game →</a>`
    : "";

  const card = document.createElement("article");
  card.className = "game-card" + (featured ? " featured" : "");
  card.dataset.genre = game.genre;
  card.dataset.title = game.title.toLowerCase();

  card.innerHTML = `
    <div class="card-img">
      <img src="${game.image}" alt="${game.title} cover" loading="lazy" />
      <span class="card-rating">★ ${game.rating}</span>
    </div>
    <div class="card-body">
      <span class="card-genre ${genreClass}">${game.genre}</span>
      <h3 class="card-title">${game.title}</h3>
      <p class="card-dev">${game.developer} · ${game.year}</p>
      <div class="card-tags">
        ${game.tags.map((t) => `<span class="tag">${t}</span>`).join("")}
      </div>
      ${downloadBtn}
    </div>
  `;

  const img = card.querySelector(".card-img img");
  img.addEventListener("error", () => {
    img.parentElement.innerHTML =
      '<div class="img-placeholder">🎮</div><span class="card-rating">★ ' +
      game.rating +
      "</span>";
  });

  return card;
}

// ══════════════════════════════════════════════════════════════════
//  INDEX PAGE
// ══════════════════════════════════════════════════════════════════
async function initIndex() {
  const grid = document.getElementById("featured-grid");
  if (!grid) return;

  const games = await loadGames();
  if (!games.length) return;

  games.slice(0, 4).forEach((g) => {
    grid.appendChild(buildCard(g));
  });
}

// ══════════════════════════════════════════════════════════════════
//  GAMES PAGE
// ══════════════════════════════════════════════════════════════════
async function initGames() {
  const grid = document.getElementById("games-grid");
  if (!grid) return;

  const games = await loadGames();

  // Render all
  function renderGames(list) {
    grid.innerHTML = "";
    if (!list.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          <div class="icon">🔍</div>
          <p>No games found. Try a different filter.</p>
        </div>`;
      return;
    }
    list.forEach((g) => grid.appendChild(buildCard(g)));
  }

  renderGames(games);

  // ── Filter chips ──
  const chips = document.querySelectorAll(".filter-chip");
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");

      const genre = chip.dataset.genre;
      const query =
        document.getElementById("search-input")?.value.toLowerCase() || "";

      let filtered =
        genre === "all" ? games : games.filter((g) => g.genre === genre);
      if (query)
        filtered = filtered.filter((g) =>
          g.title.toLowerCase().includes(query),
        );

      renderGames(filtered);
    });
  });

  // ── Search ──
  const searchInput = document.getElementById("search-input");
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const query = searchInput.value.toLowerCase();
      const activeChip = document.querySelector(".filter-chip.active");
      const genre = activeChip?.dataset.genre || "all";

      let filtered =
        genre === "all" ? games : games.filter((g) => g.genre === genre);
      if (query)
        filtered = filtered.filter((g) =>
          g.title.toLowerCase().includes(query),
        );

      renderGames(filtered);
    });
  }
}

// ══════════════════════════════════════════════════════════════════
//  ROUTER — run the right init based on current page
// ══════════════════════════════════════════════════════════════════
document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;
  if (page === "index") initIndex();
  if (page === "games") initGames();

  // Mark active nav link
  const path = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((a) => {
    if (a.getAttribute("href") === path) a.classList.add("active");
  });
});
