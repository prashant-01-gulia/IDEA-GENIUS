
const form = document.getElementById("idea-form");
const categoryInput = document.getElementById("category");
const goalInput = document.getElementById("goal");
const generateButton = document.getElementById("generate-btn");
const results = document.getElementById("results");

const API_BASE_URL = "http://[::1]:3000";
async function getAuthHeaders() {
  const auth = window.IDEAGENIUS_AUTH?.auth;
  const user = auth?.currentUser;

  if (!user) {
    throw new Error("Please sign in with Google first.");
  }

  const token = await user.getIdToken();

  return {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  };
}
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const category = categoryInput.value.trim() || "General";
  const goal = goalInput.value.trim();

  if (!goal) {
    goalInput.focus();
    return;
  }

  generateButton.disabled = true;
  generateButton.innerHTML =
    "<span>Generating ideas...</span><span>✦</span>";

  results.replaceChildren();

  const loading = document.createElement("div");
  loading.className = "results-placeholder";
  loading.textContent = "✦ Your ideas are being generated...";
  results.append(loading);

  try {
    const response = await fetch(`${API_BASE_URL}/api/ideas`, {
      method: "POST",
      headers: await getAuthHeaders(), 
      body: JSON.stringify({ category, goal })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "The idea service is unavailable. Please try again."
      );
    }

    renderIdeas(data.ideas ?? data);
  } catch (error) {
    results.replaceChildren();

    const message = document.createElement("p");
    message.className = "results-placeholder";
    message.textContent =
      error.message || "Something went wrong. Please try again.";

    results.append(message);
  } finally {
    generateButton.disabled = false;
    generateButton.innerHTML =
      "<span>Generate My Ideas</span><span>✦</span>";
  }
});

function renderIdeas(ideas) {
  results.replaceChildren();

  const heading = document.createElement("h2");
  heading.className = "results-heading";
  heading.textContent = "Your Ideas ✦";
  results.append(heading);

  const text =
    typeof ideas === "string"
      ? ideas
      : JSON.stringify(ideas, null, 2);

const sections = text
   .split(/(?=(?:#{1,3}\s*)?(?:\*\*)?IDEA\s+\d+\s*[—–:-])/gi)
    .map((part) => part.trim())
    .filter(Boolean); 

  const cards = sections.length ? sections : [text];

  cards.forEach((idea, index) => {
    const card = document.createElement("article");
    card.className = "idea-card";

    const title = document.createElement("h3");
    title.textContent = `✦ Idea ${index + 1}`;

    const content = document.createElement("p");
    content.className = "idea-content";
    content.textContent = idea;

    const copyButton = document.createElement("button");
    copyButton.type = "button";
    copyButton.className = "copy-idea-btn";
    copyButton.textContent = "Copy idea";

    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(idea);
        copyButton.textContent = "Copied ✓";
      } catch {
        const temporary = document.createElement("textarea");
        temporary.value = idea;
        temporary.style.position = "fixed";
        temporary.style.opacity = "0";
        document.body.append(temporary);
        temporary.select();

        const copied = document.execCommand("copy");
        temporary.remove();
        copyButton.textContent = copied ? "Copied ✓" : "Copy failed";
      }

      setTimeout(() => {
        copyButton.textContent = "Copy idea";
      }, 1800);
    });

    card.append(title, content, copyButton);
    results.append(card);
  });

  const againButton = document.createElement("button");
  againButton.type = "button";
  againButton.className = "generate-again-btn";
  againButton.textContent = "↻ Generate Again";
  againButton.addEventListener("click", () => form.requestSubmit());

  results.append(againButton);
}
const compareForm = document.getElementById("compare-form");
const compareQuestion = document.getElementById("compare-question");
const compareButton = document.getElementById("compare-btn");
const compareResults = document.getElementById("compare-results");

if (compareForm) {
  compareForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const question = compareQuestion.value.trim();
    if (!question) return;

    compareButton.disabled = true;
    compareButton.textContent = "Comparing answers...";
    compareResults.replaceChildren();

    const loading = document.createElement("p");
    loading.className = "results-placeholder";
    loading.textContent = "✦ Getting responses from connected services...";
    compareResults.append(loading);

    try {
      const response = await fetch(`${API_BASE_URL}/api/compare`, {
        method: "POST",
        headers: await getAuthHeaders(),
        body: JSON.stringify({ question })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not compare answers.");
      }

      compareResults.replaceChildren();

     const services = [
  { key: "gemini", name: "Gemini" },
  { key: "openRouter", name: "OpenRouter AI" },
  { key: "webResearch", name: "Web Research" }
]; 

      services.forEach((service) => {
        const result = data.answers?.[service.key] || {
          status: "not_connected",
          answer: "This service is not connected yet."
        };

        const card = document.createElement("article");
        card.className = "idea-card";

        const title = document.createElement("h3");
        title.textContent = service.name;

        const status = document.createElement("p");
        status.className = "ai-status";
        status.textContent =
          result.status === "success"
            ? "Connected · Response received"
            : result.status === "not_connected"
              ? "Not connected yet"
              : "Temporarily unavailable";

        const answer = document.createElement("p");
        answer.className = "idea-content";
        answer.textContent = result.answer || "No answer returned.";

        const copyButton = document.createElement("button");
        copyButton.type = "button";
        copyButton.className = "copy-idea-btn";
        copyButton.textContent = "Copy answer";

        copyButton.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(answer.textContent);
            copyButton.textContent = "Copied ✓";
          } catch {
            copyButton.textContent = "Copy unavailable";
          }

          window.setTimeout(() => {
            copyButton.textContent = "Copy answer";
          }, 1800);
        });

        card.append(title, status, answer, copyButton);
        compareResults.append(card);
      });
    } catch (error) {
      compareResults.replaceChildren();

      const message = document.createElement("p");
      message.className = "results-placeholder";
      message.textContent =
        error.message || "Something went wrong. Please try again.";

      compareResults.append(message);
    } finally {
      compareButton.disabled = false;
      compareButton.innerHTML =
        "<span>Compare AI Answers</span><span>✦</span>";
    }
  });
}


// IDEA GENIUS — AI CODE STUDIO
const codeForm = document.getElementById("code-form");
const codeLanguage = document.getElementById("code-language");
const codePrompt = document.getElementById("code-prompt");
const codeGenerateButton = document.getElementById("code-generate-btn");
const codeResults = document.getElementById("code-results");

if (codeForm) {
  codeForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const language = codeLanguage.value;
    const prompt = codePrompt.value.trim();

    if (!prompt) {
      codePrompt.focus();
      return;
    }

    codeGenerateButton.disabled = true;
    codeGenerateButton.innerHTML =
      "<span>Generating code...</span><span>✦</span>";

    codeResults.replaceChildren();

    const loading = document.createElement("p");
    loading.className = "results-placeholder";
    loading.textContent = "✦ AI is writing your code...";
    codeResults.append(loading);

    try {
      const response = await fetch(`${API_BASE_URL}/api/code`, {
        method: "POST",
        headers: await getAuthHeaders(),
        body: JSON.stringify({ language, prompt })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Code generation failed.");
      }

      codeResults.replaceChildren();

      const heading = document.createElement("h3");
      heading.textContent = "Your Generated Code";

      const codeBlock = document.createElement("pre");
      codeBlock.style.cssText =
        "white-space:pre-wrap;overflow-wrap:anywhere;overflow-x:auto;padding:20px;border-radius:12px;background:#080d1b;color:#dcecff;border:1px solid rgba(0,234,255,.3);line-height:1.7;";

      const code = document.createElement("code");
      code.textContent = data.code || "No code was returned.";
      codeBlock.append(code);

      const copyButton = document.createElement("button");
      copyButton.type = "button";
      copyButton.textContent = "Copy Code";
      copyButton.className = "copy-idea-btn";

      copyButton.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(code.textContent);
          copyButton.textContent = "Copied ✓";
        } catch {
          copyButton.textContent = "Copy unavailable";
        }

        window.setTimeout(() => {
          copyButton.textContent = "Copy Code";
        }, 1800);
      });

      codeResults.append(heading, codeBlock, copyButton);

    } catch (error) {
      codeResults.replaceChildren();

      const message = document.createElement("p");
      message.className = "results-placeholder";
      message.textContent =
        error.message || "Something went wrong. Please try again.";

      codeResults.append(message);

    } finally {
      codeGenerateButton.disabled = false;
      codeGenerateButton.innerHTML =
        "<span>Generate Code</span><span>✦</span>";
    }
  });
}

// =========================================
// IDEA GENIUS — SIDEBAR NAVIGATION
// =========================================

document.addEventListener("DOMContentLoaded", () => {
  const navLinks = document.querySelectorAll(
    ".studio-sidebar .studio-nav-item[href]"
  );

  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();

      const targetId = link.getAttribute("href");
      const target = document.querySelector(targetId);

      if (!target) return;

      navLinks.forEach((item) => {
        item.classList.remove("active");
      });

      link.classList.add("active");

      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });
  });
});


// =========================================
// MOBILE NAVIGATION DRAWER
// =========================================
document.addEventListener("DOMContentLoaded", () => {
  const menuButton = document.getElementById("studio-menu-toggle");
  const sidebar = document.querySelector(".studio-sidebar");

  if (!menuButton || !sidebar) return;

  const backdrop = document.createElement("div");
  backdrop.className = "studio-menu-backdrop";
  document.querySelector(".code-studio-shell").appendChild(backdrop);

  function openMenu() {
    sidebar.classList.add("is-open");
    backdrop.classList.add("is-visible");
    document.body.classList.add("studio-menu-open");
    menuButton.setAttribute("aria-expanded", "true");
    menuButton.setAttribute("aria-label", "Close navigation menu");
  }

  function closeMenu() {
    sidebar.classList.remove("is-open");
    backdrop.classList.remove("is-visible");
    document.body.classList.remove("studio-menu-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation menu");
  }

  menuButton.addEventListener("click", () => {
    if (sidebar.classList.contains("is-open")) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  backdrop.addEventListener("click", closeMenu);

  sidebar.querySelectorAll(".studio-nav-item[href]").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
});
