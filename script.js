const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".primary-navigation");

if (menuToggle && navigation) {
  function closeNavigation() {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    navigation.classList.remove("is-open");
  }

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    navigation.classList.toggle("is-open", !isOpen);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      closeNavigation();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      closeNavigation();
      menuToggle.focus();
    }
  });
}

// Keep the homepage lively without making motion a barrier to reading.
if (document.body.classList.contains("home-page") && "IntersectionObserver" in window) {
  const revealTargets = document.querySelectorAll(
    ".hero-copy > *, .hero-art, .section-heading, .pillar-card, .devotional-art, .devotional-copy, .step-card, .article-card, .story-card, .community-stat, .newsletter-inner, .contact-card"
  );

  if (revealTargets.length) {
    revealTargets.forEach((element, index) => {
      element.classList.add("motion-reveal");
      if (element.matches(".pillar-card, .step-card, .article-card, .story-card, .community-stat, .contact-card")) {
        element.style.setProperty("--reveal-delay", `${(index % 4) * 80}ms`);
      }
    });

    document.documentElement.classList.add("motion-ready");
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });

    revealTargets.forEach((element) => revealObserver.observe(element));
  }
}

const changingWords = document.querySelector(".changing-words");
if (changingWords && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const phrases = (changingWords.dataset.words || "").split("|").filter(Boolean);
  let phraseIndex = 0;

  if (phrases.length > 1) {
    window.setInterval(() => {
      if (document.hidden) return;
      changingWords.classList.add("is-changing");
      window.setTimeout(() => {
        phraseIndex = (phraseIndex + 1) % phrases.length;
        changingWords.textContent = phrases[phraseIndex];
        changingWords.classList.remove("is-changing");
      }, 220);
    }, 3000);
  }
}

const newsletterForm = document.querySelector(".newsletter-form");

if (newsletterForm) {
  const emailInput = newsletterForm.querySelector('input[type="email"]');
  const formMessage = newsletterForm.parentElement.querySelector(".form-message");

  newsletterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formMessage.classList.remove("is-success", "is-error");

    if (!emailInput.validity.valid) {
      formMessage.textContent = emailInput.validity.valueMissing
        ? "Please enter your email address."
        : "Please enter a valid email address.";
      formMessage.classList.add("is-error");
      emailInput.focus();
      return;
    }

    const subscriptionEmail = new URL("mailto:noahngoma807@gmail.com");
    subscriptionEmail.searchParams.set("subject", "The Ordered Home weekly newsletter");
    subscriptionEmail.searchParams.set(
      "body",
      `Please add this email address to the weekly newsletter: ${emailInput.value.trim()}`
    );
    window.location.href = subscriptionEmail.toString();
    formMessage.textContent = "Your email app should open with a subscription request. Press Send there to complete it.";
    formMessage.classList.add("is-success");
  });
}

const faqChatForm = document.querySelector("#faq-chat-form");

if (faqChatForm) {
  const chatInput = faqChatForm.querySelector("input");
  const chatLog = document.querySelector("#faq-chat-messages");
  const chatSuggestions = document.querySelectorAll(".faq-chat-suggestion");
  const knowledge = [];
  const stopWords = new Set("a an and are as at be by can do for from how i in is it of on or our the their this to was we what when where which who why with you your".split(" "));
  const relatedTerms = [
    ["kid", "child", "children", "teen", "youngster"],
    ["screen", "device", "phone", "technology", "digital"],
    ["pray", "prayer", "devotion", "scripture", "faith"],
    ["marriage", "couple", "partner", "spouse", "relationship"],
    ["cost", "free", "price", "payment", "pay"],
    ["newsletter", "subscribe", "weekly", "email"],
    ["resource", "guide", "download", "book", "reading"]
  ];

  function addKnowledge(text, title, href) {
    const cleanText = String(text || "").replace(/\s+/g, " ").trim();
    if (cleanText.length > 35) knowledge.push({ text: cleanText, title, href });
  }

  function indexWebsiteContent() {
    document.querySelectorAll("main p, main h2, main h3").forEach((element) => {
      if (element.closest(".faq-chat")) return;
      const section = element.closest("section");
      const title = section?.querySelector("h1, h2, h3")?.textContent.trim() || "The Ordered Home";
      addKnowledge(element.textContent, title, "#" + (section?.id || "faq"));
    });
    document.querySelectorAll(".faq-item").forEach((item) => {
      const question = item.querySelector("summary")?.textContent.trim() || "Frequently asked question";
      const answer = item.querySelector("p")?.textContent.trim() || "";
      addKnowledge(`${question} ${answer}`, question, "#faq");
    });

    const siteContent = window.OrderedHomeContent;
    if (!siteContent) return;

    (siteContent.articles || []).forEach((article) => {
      const href = `article.html?story=${encodeURIComponent(article.id)}`;
      const title = article.title || "Journal article";
      [article.excerpt, article.introduction, article.quote, ...(article.practice || [])].forEach((text) => addKnowledge(text, title, href));
      (article.sections || []).forEach((section) => {
        const sectionTitle = `${title} — ${section.heading}`;
        (section.paragraphs || []).forEach((text) => addKnowledge(text, sectionTitle, href));
      });
    });

    (siteContent.resources || []).forEach((resource) => {
      const title = resource.title || "Family resource";
      const href = "resources.html";
      [resource.category, resource.description, resource.preview, resource.format, ...(resource.contents || [])]
        .forEach((text) => addKnowledge(text, title, href));
    });
  }

  function tokens(text) {
    return String(text).toLowerCase().match(/[a-z0-9']+/g) || [];
  }

  function expandQuery(query) {
    const terms = new Set(tokens(query).filter((term) => term.length > 1 && !stopWords.has(term)));
    relatedTerms.forEach((group) => {
      if (group.some((term) => terms.has(term) || [...terms].some((queryTerm) => queryTerm.startsWith(term) || term.startsWith(queryTerm)))) {
        group.forEach((term) => terms.add(term));
      }
    });
    return [...terms];
  }

  function findRelevantPassages(question) {
    const terms = expandQuery(question);
    if (!terms.length) return [];
    const documentFrequency = new Map();
    const corpus = knowledge.map((entry) => {
      const words = tokens(`${entry.title} ${entry.text}`);
      const frequencies = new Map();
      words.forEach((word) => frequencies.set(word, (frequencies.get(word) || 0) + 1));
      new Set(words).forEach((word) => documentFrequency.set(word, (documentFrequency.get(word) || 0) + 1));
      return { entry, words, frequencies };
    });
    const averageLength = corpus.reduce((sum, item) => sum + item.words.length, 0) / Math.max(corpus.length, 1);
    const normalizedQuestion = question.toLowerCase().replace(/[?!.,]/g, " ").trim();

    return corpus.map((item) => {
      let score = 0;
      terms.forEach((term) => {
        const count = item.frequencies.get(term) || 0;
        if (!count) return;
        const inverseFrequency = Math.log(1 + (corpus.length - (documentFrequency.get(term) || 0) + 0.5) / ((documentFrequency.get(term) || 0) + 0.5));
        score += inverseFrequency * (count * 2.2) / (count + 1.2 * (0.25 + 0.75 * item.words.length / Math.max(averageLength, 1)));
      });
      if (normalizedQuestion.length > 5 && item.entry.text.toLowerCase().includes(normalizedQuestion)) score += 3;
      return { ...item.entry, score };
    }).filter((item) => item.score > 0.45)
      .sort((first, second) => second.score - first.score)
      .filter((item, index, results) => results.findIndex((candidate) => candidate.href === item.href && candidate.title === item.title) === index)
      .slice(0, 2);
  }

  indexWebsiteContent();

  // The mission page is a static page, so add its published copy when hosted over HTTP.
  fetch("about.html").then((response) => response.ok ? response.text() : "").then((markup) => {
    if (!markup) return;
    const aboutPage = new DOMParser().parseFromString(markup, "text/html");
    aboutPage.querySelectorAll("main p, main h1, main h2, main h3").forEach((element) => {
      const section = element.closest("section");
      addKnowledge(element.textContent, section?.querySelector("h1, h2, h3")?.textContent.trim() || "About The Ordered Home", "about.html" + (section?.id ? `#${section.id}` : ""));
    });
  }).catch(() => {});

  function addChatMessage(message, sender) {
    const bubble = document.createElement("p");
    bubble.className = `faq-chat-message faq-chat-${sender}`;
    bubble.textContent = message;
    chatLog.append(bubble);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function answerQuestion(question) {
    addChatMessage(question, "user");
    const matches = findRelevantPassages(question);
    if (!matches.length) {
      addChatMessage("I couldn't find an answer to that in the website content I have. Try asking about family life, faith, parenting, marriage, or our resources. You can also email noahngoma807@gmail.com.", "bot");
      return;
    }

    const introduction = document.createElement("p");
    introduction.className = "faq-chat-message faq-chat-bot";
    introduction.textContent = "Here are the most relevant things I found on the site:";
    chatLog.append(introduction);
    matches.forEach((match) => {
      const bubble = document.createElement("p");
      bubble.className = "faq-chat-message faq-chat-bot";
      bubble.textContent = match.text;
      const source = document.createElement("a");
      source.href = match.href;
      source.textContent = `Read more: ${match.title}`;
      source.className = "faq-chat-source";
      bubble.append(document.createElement("br"), source);
      chatLog.append(bubble);
    });
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  faqChatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const question = chatInput.value.trim();
    if (!question) return;
    answerQuestion(question);
    chatInput.value = "";
    chatInput.focus();
  });

  chatSuggestions.forEach((button) => {
    button.addEventListener("click", () => answerQuestion(button.textContent.trim()));
  });
}
