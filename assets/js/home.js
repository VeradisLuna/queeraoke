const POSTS_PER_BATCH = 2;

let allPosts = [];
let renderedCount = 0;

async function loadPosts() {
  const postList = document.getElementById("post-list");
  const loadMoreBtn = document.getElementById("load-more-btn");

  try {
    const response = await fetch("data/posts.json");
    if (!response.ok) {
      throw new Error("Could not load posts.json");
    }

    allPosts = await response.json();

    allPosts.sort((a, b) => new Date(b.date) - new Date(a.date));

    postList.innerHTML = "";
    renderNextBatch();

    if (allPosts.length > renderedCount) {
      loadMoreBtn.hidden = false;
    }

    loadMoreBtn.addEventListener("click", () => {
      renderNextBatch();

      if (renderedCount >= allPosts.length) {
        loadMoreBtn.hidden = true;
      }
    });
  } catch (error) {
    postList.innerHTML = `
      <div class="post-card">
        <article class="post-card__bubble">
          <p class="post-card__excerpt">
            Sorry — the posts couldn’t be loaded locally.
          </p>
          <p class="post-card__excerpt">
            If you're opening this directly from the file system, run a small local server instead.
          </p>
        </article>
      </div>
    `;
    console.error(error);
  }
}

function renderNextBatch() {
  const postList = document.getElementById("post-list");
  const nextPosts = allPosts.slice(renderedCount, renderedCount + POSTS_PER_BATCH);

  nextPosts.forEach(post => {
    const article = document.createElement("article");
    article.className = "post-card";

    article.innerHTML = `
      <div class="post-card__bubble">
        <div class="post-card__meta">
          <span>${formatDisplayDate(post.date)}</span>
          <span>${post.readingTime}</span>
        </div>
        <h2 class="post-card__title">
          <a href="${post.path}">${escapeHtml(post.title)}</a>
        </h2>
        <p class="post-card__excerpt">${escapeHtml(post.excerpt)}</p>
        <div class="post-card__actions">
          <a class="post-link" href="${post.path}">Open message →</a>
        </div>
      </div>
    `;

    postList.appendChild(article);
  });

  renderedCount += nextPosts.length;
}

function formatDisplayDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

loadPosts();