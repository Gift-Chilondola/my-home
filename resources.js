const familyResources = window.OrderedHomeContent.resources;
const resourceUI = window.OrderedHomeUI;
const resourceGrid = document.querySelector("#resource-results");
const resourceSearch = document.querySelector("#resource-search");
const resourceClear = document.querySelector(".search-clear");
const resourceCount = document.querySelector("#resource-count");
const resourceEmpty = document.querySelector("#resource-empty-state");
const resourceMessage = document.querySelector("#resource-message");
const resourceSavedButton = document.querySelector("#resource-saved-filter");
const resourceSavedCount = document.querySelector("#resource-saved-count");
const resourceDialog = document.querySelector("#resource-dialog");
let resourceCategory = new URLSearchParams(window.location.search).get("category") || "all";
let savedResourcesOnly = false;
let savedResources = resourceUI.readSaved("orderedHomeSavedResources");
let previewedResource = null;

function setResourceMessage(text, isError = false) {
  resourceMessage.textContent = text;
  resourceMessage.classList.toggle("is-error", isError);
}

function updateSavedResourceCount() {
  resourceSavedCount.textContent = String(savedResources.length);
  resourceSavedButton.setAttribute("aria-pressed", String(savedResourcesOnly));
  resourceSavedButton.querySelector("span").textContent = savedResourcesOnly ? "♥" : "♡";
}

function getMatchingResources() {
  const query = resourceSearch.value.trim().toLocaleLowerCase();
  return familyResources.filter((resource) => {
    const matchesCategory = resourceCategory === "all" || resource.categoryId === resourceCategory;
    const matchesSaved = !savedResourcesOnly || savedResources.includes(resource.id);
    const searchText = [resource.title, resource.category, resource.description, resource.preview, resource.format, ...resource.contents]
      .join(" ")
      .toLocaleLowerCase();
    return matchesCategory && matchesSaved && (!query || searchText.includes(query));
  });
}

function resourceCard(resource) {
  const saved = savedResources.includes(resource.id);
  return `<article class="library-card">
    <div class="library-card-topline">
      <span class="resource-index" aria-hidden="true">${resourceUI.escapeHtml(resource.icon)}</span>
      <span class="resource-type">${resourceUI.escapeHtml(resource.format)}</span>
    </div>
    <div class="article-byline"><span class="category-label">${resourceUI.escapeHtml(resource.category)}</span><span>Made for real homes</span></div>
    <h3>${resourceUI.escapeHtml(resource.title)}</h3>
    <p>${resourceUI.escapeHtml(resource.description)}</p>
    <div class="library-card-actions">
      <button class="button button-solid" type="button" data-resource-action="download" data-resource="${resourceUI.escapeHtml(resource.id)}">Download guide <span aria-hidden="true">↓</span></button>
      <button class="button button-outline" type="button" data-resource-action="preview" data-resource="${resourceUI.escapeHtml(resource.id)}">Take a look <span aria-hidden="true">↗</span></button>
      <button class="icon-button ${saved ? "is-saved" : ""}" type="button" data-resource-action="save" data-resource="${resourceUI.escapeHtml(resource.id)}" aria-pressed="${saved}" aria-label="${saved ? "Remove from" : "Save to"} your library: ${resourceUI.escapeHtml(resource.title)}" title="${saved ? "Remove from" : "Save to"} your library">${saved ? "♥" : "♡"}</button>
    </div>
  </article>`;
}

function renderResources() {
  const matching = getMatchingResources();
  resourceGrid.innerHTML = matching.map(resourceCard).join("");
  resourceCount.textContent = matching.length === 0
    ? "No resources to show."
    : `${matching.length} thoughtful ${matching.length === 1 ? "starting point" : "starting points"}`;
  resourceEmpty.hidden = matching.length !== 0;
  resourceClear.hidden = resourceSearch.value.length === 0;
  updateSavedResourceCount();
}

function setResourceCategory(category) {
  resourceCategory = category;
  document.querySelectorAll(".filter-chip").forEach((button) => {
    const active = button.dataset.category === resourceCategory;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  const url = new URL(window.location.href);
  if (resourceCategory === "all") {
    url.searchParams.delete("category");
  } else {
    url.searchParams.set("category", resourceCategory);
  }
  window.history.replaceState({}, "", url);
  renderResources();
}

function makeDownloadText(resource) {
  const pages = resource.pages.map((page) => [
    page.heading.toUpperCase(),
    "",
    page.reading ? `READ TOGETHER\n${page.reading}` : "",
    "",
    "TALK ABOUT IT",
    page.prompt,
    "",
    "A SIMPLE PRAYER",
    page.prayer,
    ""
  ].filter(Boolean).join("\n")).join("\n");

  return [
    "THE ORDERED HOME",
    resource.title.toUpperCase(),
    resource.description,
    "",
    `A verse to carry with you: ${resource.scripture}`,
    "",
    "INSIDE THIS GUIDE",
    ...resource.contents.map((item) => `• ${item}`),
    "",
    pages,
    "A NOTE FOR YOUR HOME",
    "Use what serves your family. Adapt it to your season. Leave room for grace.",
    "",
    "The Ordered Home · Faith. Family. Love.",
    "This original guide is free to use and share with your household."
  ].join("\n");
}

function downloadResource(resource) {
  const file = new Blob([makeDownloadText(resource)], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const downloadLink = document.createElement("a");
  downloadLink.href = url;
  downloadLink.download = `${resource.fileName}.txt`;
  downloadLink.hidden = true;
  document.body.append(downloadLink);
  downloadLink.click();
  downloadLink.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  setResourceMessage(`${resource.title} has been prepared as a free, printable text guide.`);
}

function showResourcePreview(resource) {
  previewedResource = resource;
  const previewContents = document.querySelector("#dialog-contents");
  const rows = resource.contents.map((item) => `<li>${resourceUI.escapeHtml(item)}</li>`).join("");
  previewContents.innerHTML = `<h3>Inside this little guide</h3><ul>${rows}</ul>`;
  document.querySelector("#dialog-title").textContent = resource.title;
  document.querySelector("#dialog-category").textContent = resource.category;
  document.querySelector("#dialog-description").textContent = resource.preview;
  document.querySelector("#dialog-scripture").textContent = `A verse to carry with you: ${resource.scripture}`;
  document.querySelector("#dialog-icon").textContent = resource.icon;
  resourceDialog.showModal();
  document.querySelector("[data-close-dialog]").focus();
}

document.querySelector(".category-filters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (button) {
    setResourceCategory(button.dataset.category);
  }
});

resourceSearch.addEventListener("input", renderResources);
resourceClear.addEventListener("click", () => {
  resourceSearch.value = "";
  resourceSearch.focus();
  renderResources();
});

resourceSavedButton.addEventListener("click", () => {
  savedResourcesOnly = !savedResourcesOnly;
  renderResources();
  setResourceMessage(savedResourcesOnly ? "Showing your saved family library." : "Showing every free family resource.");
});

resourceGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-resource-action]");
  if (!button) {
    return;
  }
  const resource = familyResources.find((item) => item.id === button.dataset.resource);
  if (!resource) {
    return;
  }

  if (button.dataset.resourceAction === "preview") {
    showResourcePreview(resource);
    return;
  }
  if (button.dataset.resourceAction === "download") {
    downloadResource(resource);
    return;
  }

  const wasSaved = savedResources.includes(resource.id);
  const nextSaved = wasSaved
    ? savedResources.filter((id) => id !== resource.id)
    : [...savedResources, resource.id];
  if (!resourceUI.writeSaved("orderedHomeSavedResources", nextSaved)) {
    setResourceMessage("Your browser couldn't save this change. Check its storage settings and try again.", true);
    return;
  }
  savedResources = nextSaved;
  renderResources();
  setResourceMessage(wasSaved ? "Removed from your family library." : "Saved to your family library.");
});

document.querySelector("[data-close-dialog]").addEventListener("click", () => resourceDialog.close());
resourceDialog.addEventListener("click", (event) => {
  if (event.target === resourceDialog) {
    resourceDialog.close();
  }
});
document.querySelector("#dialog-download").addEventListener("click", () => {
  if (previewedResource) {
    downloadResource(previewedResource);
    resourceDialog.close();
  }
});

if (!["all", "devotion", "marriage", "parenting", "family", "community"].includes(resourceCategory)) {
  resourceCategory = "all";
}
setResourceCategory(resourceCategory);
