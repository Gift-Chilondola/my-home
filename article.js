const storyData = window.OrderedHomeContent.articles;
const storyUI = window.OrderedHomeUI;
const storyId = new URLSearchParams(window.location.search).get("story");
const story = storyData.find((article) => article.id === storyId);
const storyView = document.querySelector("#article-view");
const storyMessage = document.querySelector("#article-message");
const sectionId = (index) => `article-section-${index + 1}`;
let readingList = storyUI.readSaved("orderedHomeReadingList");
let bodyFontSize = 16;

function setStoryMessage(text, isError = false) {
  storyMessage.textContent = text;
  storyMessage.classList.toggle("is-error", isError);
}

function renderMissingStory() {
  document.title = "Story not found — The Ordered Home";
  storyView.innerHTML = `<div class="article-loading">
    <p class="eyebrow">From The Ordered Home Journal</p>
    <h1>This story seems to have wandered.</h1>
    <p>It may have moved, or the link might not be quite right. The Journal has plenty of other good reading.</p>
    <a class="button button-solid" href="blog.html">Browse the Journal <span aria-hidden="true">→</span></a>
  </div>`;
  document.querySelector("#related-title").textContent = "Find another story.";
  renderRelated();
}

function renderRelated() {
  const related = story
    ? storyData
      .filter((article) => article.id !== story.id)
      .sort((first, second) => Number(second.categoryId === story.categoryId) - Number(first.categoryId === story.categoryId))
      .slice(0, 3)
    : storyData.slice(0, 3);

  document.querySelector("#related-articles").innerHTML = related.map((article) => `<a class="related-card" href="${storyUI.articleUrl(article)}">
    <div class="related-image" style="background-image:url(&quot;${storyUI.escapeHtml(article.image)}&quot;)" role="img" aria-label="${storyUI.escapeHtml(article.imageAlt)}"></div>
    <div class="related-copy">
      <div class="article-byline"><span class="category-label">${storyUI.escapeHtml(article.category)}</span><span>${storyUI.escapeHtml(String(article.time))} min</span></div>
      <h3>${storyUI.escapeHtml(article.title)}</h3>
    </div>
  </a>`).join("");
}

function renderStory(article) {
  const saved = readingList.includes(article.id);
  const contentSections = article.sections.map((section, index) => {
    const paragraphs = section.paragraphs
      .map((paragraph) => `<p>${storyUI.escapeHtml(paragraph)}</p>`)
      .join("");
    return `<section aria-labelledby="${sectionId(index)}"><h2 id="${sectionId(index)}">${storyUI.escapeHtml(section.heading)}</h2>${paragraphs}</section>`;
  }).join("");
  const outline = article.sections.map((section, index) => `<li><a href="#${sectionId(index)}">${storyUI.escapeHtml(section.heading)}</a></li>`).join("");
  const checklist = article.practice.map((step) => `<li>${storyUI.escapeHtml(step)}</li>`).join("");

  document.title = `${article.title} — The Ordered Home Journal`;
  document.querySelector('meta[name="description"]').content = article.excerpt;
  document.querySelector('meta[property="og:title"]').content = `${article.title} — The Ordered Home`;
  document.querySelector('meta[property="og:description"]').content = article.excerpt;
  document.querySelector("#article-breadcrumb-category").textContent = article.category;

  storyView.innerHTML = `<header class="article-top">
      <div class="article-byline"><span class="category-label">${storyUI.escapeHtml(article.category)}</span><span>${storyUI.escapeHtml(article.date)}</span><span>${storyUI.escapeHtml(String(article.time))} min read</span></div>
      <h1>${storyUI.escapeHtml(article.title)}</h1>
      <p class="article-deck">${storyUI.escapeHtml(article.excerpt)}</p>
      <div class="article-utility">
        <div class="article-author">
          <span class="author-avatar" aria-hidden="true">${storyUI.escapeHtml(article.initials)}</span>
          <span class="article-author-name">${storyUI.escapeHtml(article.author)}<span class="article-author-role">${storyUI.escapeHtml(article.role)}</span></span>
        </div>
        <div class="article-actions" aria-label="Story tools">
          <button type="button" data-story-action="listen" aria-pressed="false" aria-label="Listen to this story"><span aria-hidden="true">▷</span> Listen</button>
          <button type="button" data-story-action="save" aria-pressed="${saved}"><span aria-hidden="true">${saved ? "♥" : "♡"}</span> <span id="save-label">${saved ? "Saved" : "Save"}</span></button>
          <button type="button" data-story-action="share" aria-label="Copy a link to this story"><span aria-hidden="true">↗</span> Share</button>
          <button type="button" class="utility-compact" data-story-action="smaller" aria-label="Make article text smaller">A−</button>
          <button type="button" class="utility-compact" data-story-action="larger" aria-label="Make article text larger">A+</button>
        </div>
      </div>
    </header>
    <div class="article-cover" role="img" aria-label="${storyUI.escapeHtml(article.imageAlt)}" style="background-image:url(&quot;${storyUI.escapeHtml(article.image)}&quot;)"></div>
    <div class="article-layout">
      <div class="article-body" id="article-body">
        <p class="article-introduction">${storyUI.escapeHtml(article.introduction)}</p>
        <blockquote class="article-pullquote">${storyUI.escapeHtml(article.quote)}</blockquote>
        <p class="article-scripture">${storyUI.escapeHtml(article.scripture)}</p>
        ${contentSections}
        <div class="article-practice">
          <p class="eyebrow">A small practice for today</p>
          <h2>Start where you are.</h2>
          <ol>${checklist}</ol>
        </div>
        <p>Give yourself permission to adapt this practice to your family's season. There is no perfect way to begin—only the small, grace-filled choice to begin again.</p>
        <div class="article-end">
          <p>Shared with care by The Ordered Home.</p>
          <div class="article-end-buttons">
            <button type="button" data-story-action="save"><span aria-hidden="true">${saved ? "♥" : "♡"}</span> <span id="end-save-label">${saved ? "In your reading list" : "Save for later"}</span></button>
            <button type="button" data-story-action="print">Print this story</button>
          </div>
        </div>
      </div>
      <aside class="article-sidebar">
        <nav class="reading-outline" aria-label="On this page">
          <h2>In this story</h2>
          <ol>${outline}</ol>
        </nav>
        <div class="sidebar-note">
          <p class="eyebrow">A verse to keep</p>
          <p>${storyUI.escapeHtml(article.scripture)}</p>
        </div>
      </aside>
    </div>`;

  renderRelated();
  updateReadingProgress();
  setupStoryMetadata(article);
}

function setupStoryMetadata(article) {
  const previous = document.querySelector("#story-structured-data");
  if (previous) {
    previous.remove();
  }
  const structuredData = document.createElement("script");
  structuredData.id = "story-structured-data";
  structuredData.type = "application/ld+json";
  structuredData.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    author: { "@type": "Person", name: article.author },
    datePublished: article.dateValue,
    image: article.image,
    publisher: { "@type": "Organization", name: "The Ordered Home" }
  });
  document.head.append(structuredData);
}

function updateReadingProgress() {
  const range = document.documentElement.scrollHeight - window.innerHeight;
  const percent = range > 0 ? Math.min(100, Math.max(0, (window.scrollY / range) * 100)) : 0;
  document.querySelector("#reading-progress-bar").style.width = `${percent}%`;
}

function updateSavedStoryState(isSaved) {
  document.querySelectorAll('[data-story-action="save"]').forEach((button) => {
    button.setAttribute("aria-pressed", String(isSaved));
  });
  document.querySelector("#save-label").textContent = isSaved ? "Saved" : "Save";
  document.querySelector("#end-save-label").textContent = isSaved ? "In your reading list" : "Save for later";
}

storyView.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-story-action]");
  if (!button || !story) {
    return;
  }

  switch (button.dataset.storyAction) {
    case "save": {
      const wasSaved = readingList.includes(story.id);
      const nextSaved = wasSaved
        ? readingList.filter((id) => id !== story.id)
        : [...readingList, story.id];
      if (!storyUI.writeSaved("orderedHomeReadingList", nextSaved)) {
        setStoryMessage("Your browser couldn't save this story. Check its storage settings and try again.", true);
        return;
      }
      readingList = nextSaved;
      updateSavedStoryState(!wasSaved);
      setStoryMessage(wasSaved ? "Removed from your reading list." : "Saved for a quieter moment.");
      break;
    }
    case "share":
      try {
        await storyUI.copyPageLink(storyUI.articleUrl(story));
        setStoryMessage("A link to this story is ready to paste.");
      } catch (error) {
        console.error("Could not copy the journal story link.", error);
        setStoryMessage("Couldn't copy the link. Copy the page address from your browser instead.", true);
      }
      break;
    case "print":
      window.print();
      break;
    case "smaller":
      bodyFontSize = Math.max(14, bodyFontSize - 1);
      document.querySelector("#article-body").style.fontSize = `${bodyFontSize}px`;
      setStoryMessage(bodyFontSize === 14 ? "Article text is at its smallest size." : "Article text made smaller.");
      break;
    case "larger":
      bodyFontSize = Math.min(21, bodyFontSize + 1);
      document.querySelector("#article-body").style.fontSize = `${bodyFontSize}px`;
      setStoryMessage(bodyFontSize === 21 ? "Article text is at its largest size." : "Article text made larger.");
      break;
    case "listen":
      if (!("speechSynthesis" in window)) {
        button.disabled = true;
        setStoryMessage("Read-aloud isn't available in this browser.", true);
        break;
      }
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        button.setAttribute("aria-pressed", "false");
        button.innerHTML = '<span aria-hidden="true">▷</span> Listen';
        setStoryMessage("Read-aloud paused.");
        break;
      }
      {
        const wordsToRead = [
          story.title,
          story.introduction,
          story.quote,
          ...story.sections.flatMap((section) => [section.heading, ...section.paragraphs]),
          ...story.practice
        ].join(". ");
        const narration = new SpeechSynthesisUtterance(wordsToRead);
        narration.addEventListener("end", () => {
          button.setAttribute("aria-pressed", "false");
          button.innerHTML = '<span aria-hidden="true">▷</span> Listen';
        });
        narration.addEventListener("error", () => {
          button.setAttribute("aria-pressed", "false");
          button.innerHTML = '<span aria-hidden="true">▷</span> Listen';
          setStoryMessage("The browser couldn't read this story aloud. You can still read along on this page.", true);
        });
        button.setAttribute("aria-pressed", "true");
        button.innerHTML = '<span aria-hidden="true">Ⅱ</span> Stop listening';
        window.speechSynthesis.speak(narration);
        setStoryMessage("Now reading this story aloud.");
      }
      break;
  }
});

window.addEventListener("scroll", updateReadingProgress, { passive: true });
window.addEventListener("resize", updateReadingProgress);

if (story) {
  renderStory(story);
} else {
  renderMissingStory();
}
