window.OrderedHomeUI = (() => {
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  }

  function readSaved(key) {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(saved) ? saved.filter((value) => typeof value === "string") : [];
    } catch (error) {
      console.error(`Could not read the saved ${key} list.`, error);
      return [];
    }
  }

  function writeSaved(key, values) {
    try {
      localStorage.setItem(key, JSON.stringify(values));
      return true;
    } catch (error) {
      console.error(`Could not save the ${key} list.`, error);
      return false;
    }
  }

  function articleUrl(article) {
    return `article.html?story=${encodeURIComponent(article.id)}`;
  }

  async function copyPageLink(path) {
    const url = new URL(path, window.location.href).href;
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      throw new Error("Clipboard access is unavailable in this browser.");
    }
    await navigator.clipboard.writeText(url);
    return url;
  }

  function articleByline(article) {
    return `<span class="category-label">${escapeHtml(article.category)}</span><span>${escapeHtml(article.date)}</span><span>${escapeHtml(String(article.time))} min read</span>`;
  }

  function cardImage(article, className = "journal-card-image") {
    return `<div class="${className}" role="img" aria-label="${escapeHtml(article.imageAlt)}"><img src="${escapeHtml(article.image)}" alt="${escapeHtml(article.imageAlt)}" loading="lazy" decoding="async"></div>`;
  }

  function articleCard(article, savedIds) {
    const saved = savedIds.includes(article.id);
    const href = articleUrl(article);
    return `<article class="journal-card">
      <a class="journal-card-image-link" href="${href}" tabindex="-1" aria-hidden="true">${cardImage(article)}</a>
      <div class="journal-card-body">
        <div class="article-byline">${articleByline(article)}</div>
        <h3><a href="${href}">${escapeHtml(article.title)}</a></h3>
        <p>${escapeHtml(article.excerpt)}</p>
        <a class="text-link journal-read-more" href="${href}">Read more <span aria-hidden="true">→</span></a>
        <div class="journal-card-bottom">
          <span class="journal-author"><span class="author-avatar" aria-hidden="true">${escapeHtml(article.initials)}</span>${escapeHtml(article.author)}</span>
          <div class="card-actions">
            <button class="icon-button ${saved ? "is-saved" : ""}" type="button" data-action="save" data-id="${escapeHtml(article.id)}" aria-pressed="${saved}" aria-label="${saved ? "Remove from" : "Add to"} reading list: ${escapeHtml(article.title)}" title="${saved ? "Remove from" : "Save to"} reading list">${saved ? "♥" : "♡"}</button>
            <button class="icon-button" type="button" data-action="share" data-id="${escapeHtml(article.id)}" aria-label="Copy a link to: ${escapeHtml(article.title)}" title="Copy story link">↗</button>
          </div>
        </div>
      </div>
    </article>`;
  }

  return Object.freeze({ escapeHtml, readSaved, writeSaved, articleUrl, copyPageLink, articleByline, cardImage, articleCard });
})();
