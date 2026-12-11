const journal = window.OrderedHomeContent.articles;
const journalUI = window.OrderedHomeUI;
const resultGrid = document.querySelector("#article-results");
const searchInput = document.querySelector("#article-search");
const clearSearchButton = document.querySelector(".search-clear");
const countLabel = document.querySelector("#results-count");
const noResults = document.querySelector("#empty-state");
const loadMoreButton = document.querySelector("#load-more");
const message = document.querySelector("#journal-message");
const savedFilterButton = document.querySelector("#saved-filter");
const savedCountLabel = document.querySelector("#saved-count");
const sortSelect = document.querySelector("#article-sort");
const defaultPageSize = 6;

let activeCategory = new URLSearchParams(window.location.search).get("category") || "all";
let savedOnly = false;
let visibleCount = defaultPageSize;
let savedArticles = journalUI.readSaved("orderedHomeReadingList");

function updateSavedCount() {
  savedCountLabel.textContent = String(savedArticles.length);
  savedFilterButton.setAttribute("aria-pressed", String(savedOnly));
  savedFilterButton.querySelector("span").textContent = savedOnly ? "♥" : "♡";
}

function showMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("is-error", isError);
}

function getVisibleArticles() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const matching = journal.filter((article) => {
    const matchesCategory = activeCategory === "all" || article.categoryId === activeCategory;
    const matchesSaved = !savedOnly || savedArticles.includes(article.id);
    const searchableText = [article.title, article.excerpt, article.category, article.author, article.scripture, ...article.tags]
      .join(" ")
      .toLocaleLowerCase();
    return matchesCategory && matchesSaved && (!query || searchableText.includes(query));
  });

  if (sortSelect.value === "popular") {
    return matching.sort((first, second) => second.popularity - first.popularity);
  }
  if (sortSelect.value === "shortest") {
    return matching.sort((first, second) => first.time - second.time || second.dateValue.localeCompare(first.dateValue));
  }
  return matching.sort((first, second) => second.dateValue.localeCompare(first.dateValue));
}

function renderJournal() {
  const matching = getVisibleArticles();
  const visible = matching.slice(0, visibleCount);

  resultGrid.innerHTML = visible.map((article) => journalUI.articleCard(article, savedArticles)).join("");
  countLabel.textContent = matching.length === 0
    ? "No stories to show."
    : `Showing ${visible.length} of ${matching.length} ${matching.length === 1 ? "story" : "stories"}`;
  noResults.hidden = matching.length !== 0;
  loadMoreButton.parentElement.hidden = visible.length >= matching.length;
  clearSearchButton.hidden = searchInput.value.length === 0;
  updateSavedCount();
}

function setCategory(category, updateAddress = false) {
  activeCategory = category;
  visibleCount = defaultPageSize;
  document.querySelectorAll(".filter-chip").forEach((button) => {
    const isActive = button.dataset.category === activeCategory;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
  if (updateAddress) {
    const url = new URL(window.location.href);
    if (activeCategory === "all") {
      url.searchParams.delete("category");
    } else {
      url.searchParams.set("category", activeCategory);
    }
    window.history.replaceState({}, "", url);
  }
  renderJournal();
}

const featuredArticle = journal.find((article) => article.id === "the-gentle-start") || journal[0];
const featuredImage = document.querySelector("#featured-image");
featuredImage.setAttribute("aria-label", featuredArticle.imageAlt);
featuredImage.style.backgroundImage = `url("${featuredArticle.image}")`;
document.querySelector("#featured-meta").innerHTML = journalUI.articleByline(featuredArticle);
document.querySelector("#featured-title").textContent = featuredArticle.title;
document.querySelector("#featured-excerpt").textContent = featuredArticle.excerpt;
document.querySelector("#featured-link").href = journalUI.articleUrl(featuredArticle);

document.querySelector(".category-filters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (button) {
    setCategory(button.dataset.category, true);
  }
});

searchInput.addEventListener("input", () => {
  visibleCount = defaultPageSize;
  renderJournal();
});

clearSearchButton.addEventListener("click", () => {
  searchInput.value = "";
  searchInput.focus();
  renderJournal();
});

sortSelect.addEventListener("change", () => {
  visibleCount = defaultPageSize;
  renderJournal();
});

loadMoreButton.addEventListener("click", () => {
  visibleCount += defaultPageSize;
  renderJournal();
});

savedFilterButton.addEventListener("click", () => {
  savedOnly = !savedOnly;
  visibleCount = defaultPageSize;
  renderJournal();
  showMessage(savedOnly ? "Showing your saved reading list." : "Showing all matching stories.");
});

resultGrid.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) {
    return;
  }

  const article = journal.find((item) => item.id === button.dataset.id);
  if (!article) {
    return;
  }

  if (button.dataset.action === "save") {
    const wasSaved = savedArticles.includes(article.id);
    const nextSaved = wasSaved
      ? savedArticles.filter((id) => id !== article.id)
      : [...savedArticles, article.id];
    if (!journalUI.writeSaved("orderedHomeReadingList", nextSaved)) {
      showMessage("Your browser couldn't save this change. Check its storage settings and try again.", true);
      return;
    }
    savedArticles = nextSaved;
    renderJournal();
    showMessage(wasSaved ? "Removed from your reading list." : "Saved to your reading list.");
    return;
  }

  if (button.dataset.action === "share") {
    try {
      await journalUI.copyPageLink(journalUI.articleUrl(article));
      showMessage("A link to this story is ready to paste.");
    } catch (error) {
      console.error("Could not copy the journal story link.", error);
      showMessage("Couldn't copy the link. Open the story and copy its address from the browser.", true);
    }
  }
});

if (!["all", "marriage", "parenting", "devotion", "rhythms", "community"].includes(activeCategory)) {
  activeCategory = "all";
}
setCategory(activeCategory);
