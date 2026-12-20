
let allJobs = [];
let activeCategory = "All";
let activeField = "All";
let currentModalJob = null;

// Career field keywords
const careerFields = {
  Technology: [
    "frontend",
    "developer",
    "software",
    "engineer",
    "data analyst",
    "cybersecurity",
    "quality assurance",
    "qa",
    "system analyst",
    "cloud",
    "devops",
    "fullstack",
    "web",
    "programming"
  ],

  Business: [
    "product manager",
    "business development",
    "business",
    "management",
    "finance",
    "accounting",
    "sales",
    "product operations",
    "operations",
    "marketing"
  ],

  Creative: [
    "ui/ux",
    "design",
    "designer",
    "creative",
    "digital marketing",
    "graphic",
    "content",
    "multimedia"
  ],

  Communication: [
    "technical writer",
    "writer",
    "communication",
    "public relation",
    "social media",
    "journalism",
    "media",
    "copywriter",
    "customer service"
  ]
};

// Load jobs
document.addEventListener("DOMContentLoaded", async () => {
  const grid = document.getElementById("jobs-grid");

  if (grid) {
    try {
      const response = await fetch("./data/jobs.json");

      if (!response.ok) {
        throw new Error("Unable to load jobs.json");
      }

      allJobs = await response.json();

      renderJobCards();
    } catch (error) {
      console.error("Job loading error:", error);

      grid.innerHTML = `
        <div class="card">
          <p>Unable to load vacancies. Please refresh the page.</p>
        </div>
      `;
    }
  }

  if (document.getElementById("applications-container")) {
    renderApplicationsList();
  }
});

// Filter by job type
function filterCategory(category, btnEl) {
  activeCategory = category;
  activeField = "All";

  document.querySelectorAll(".filter-btn").forEach((button) => {
    button.classList.remove("btn-primary");
  });

  if (btnEl) {
    btnEl.classList.add("btn-primary");
  }

  document.querySelectorAll(".category-card").forEach((card) => {
    card.classList.remove("active");
  });

  renderJobCards();
}

// Filter by career field
function filterField(field, btnEl) {
  activeField = field;
  activeCategory = "All";

  document.querySelectorAll(".category-card").forEach((card) => {
    card.classList.remove("active");
  });

  if (btnEl) {
    btnEl.classList.add("active");
  }

  document.querySelectorAll(".filter-btn").forEach((button) => {
    button.classList.remove("btn-primary");
  });

  renderJobCards();

  document.querySelector(".job-section")?.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

// Check career field
function matchesCareerField(job, field) {
  if (field === "All") return true;

  const title = String(job.title || "").toLowerCase();
  const desc = String(job.desc || "").toLowerCase();
  const req = String(job.req || "").toLowerCase();

  const searchableText = `${title} ${desc} ${req}`;

  const keywords = careerFields[field] || [];

  return keywords.some((keyword) =>
    searchableText.includes(keyword.toLowerCase())
  );
}

// Display job cards
function renderJobCards() {
  const grid = document.getElementById("jobs-grid");

  if (!grid) return;

  const searchInput = document.getElementById("search-input");

  const keyword = String(searchInput?.value || "")
    .toLowerCase()
    .trim();

  const user = Storage.getCurrentUser();

  const appliedIds = user
    ? (user.applications || []).map((application) =>
        String(application.jobId)
      )
    : [];

  const filtered = allJobs.filter((job) => {
    const matchCategory =
      activeCategory === "All" ||
      String(job.type || "").toLowerCase() ===
        activeCategory.toLowerCase();

    const searchableText = [
      job.title,
      job.company,
      job.location,
      job.desc,
      job.req,
      job.stipend
    ]
      .join(" ")
      .toLowerCase();

    const matchText = searchableText.includes(keyword);

    const matchField = matchesCareerField(job, activeField);

    return matchCategory && matchText && matchField;
  });

  const countLabel = document.getElementById("jobs-count");

  if (countLabel) {
    countLabel.textContent =
      `Showing ${filtered.length} of ${allJobs.length} vacancies`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="card">
        <div style="text-align:center; padding:25px;">
          <div style="font-size:2rem;">🔎</div>
          <h3>No Jobs Found</h3>
          <p style="color:#64748b;">
            Try another keyword or choose a different category.
          </p>
          <button
            class="btn btn-primary"
            onclick="resetJobFilters()">
            View All Jobs
          </button>
        </div>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map((job) => {
    const applied = appliedIds.includes(String(job.id));

    return `
      <div class="card">
        <div>
          <div style="display:flex; justify-content:space-between; margin-bottom:10px;">
            <span class="badge">${job.type}</span>

            ${
              applied
                ? '<span class="badge badge-success">Applied</span>'
                : ""
            }
          </div>

          <h3 style="font-size:1.05rem; margin-bottom:4px;">
            ${job.title}
          </h3>

          <p style="font-size:0.9rem; font-weight:500;">
            ${job.company}
          </p>

          <p style="font-size:0.8rem; color:#64748b; margin-top:2px;">
            ${job.location}
          </p>
        </div>

        <div style="margin-top:16px; padding-top:12px; border-top:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:0.8rem; color:#475569;">
            ${job.stipend}
          </span>

          <button
            onclick="openJobDetail(${job.id})"
            class="btn"
            style="padding:6px 12px; font-size:0.8rem;">
            View Details
          </button>
        </div>
      </div>
    `;
  }).join("");
}

// Reset all filters
function resetJobFilters() {
  activeCategory = "All";
  activeField = "All";

  const searchInput = document.getElementById("search-input");

  if (searchInput) {
    searchInput.value = "";
  }

  document.querySelectorAll(".filter-btn").forEach((button) => {
    button.classList.remove("btn-primary");

    if (button.textContent.trim().toLowerCase() === "all jobs") {
      button.classList.add("btn-primary");
    }
  });

  document.querySelectorAll(".category-card").forEach((card) => {
    card.classList.remove("active");
  });

  renderJobCards();
}

// Open job details
function openJobDetail(jobId) {
  currentModalJob = allJobs.find(
    (job) => String(job.id) === String(jobId)
  );

  if (!currentModalJob) return;

  document.getElementById("m-type").textContent =
    currentModalJob.type;

  document.getElementById("m-title").textContent =
    currentModalJob.title;

  document.getElementById("m-company").textContent =
    `${currentModalJob.company} • ${currentModalJob.location}`;

  document.getElementById("m-desc").textContent =
    currentModalJob.desc;

  document.getElementById("m-req").textContent =
    currentModalJob.req;

  const user = Storage.getCurrentUser();
  const applyBtn = document.getElementById("m-apply-btn");

  const isApplied =
    user &&
    (user.applications || []).some(
      (application) =>
        String(application.jobId) === String(currentModalJob.id)
    );

  applyBtn.disabled = !!isApplied;
  applyBtn.textContent = isApplied ? "Applied" : "1-Click Apply";

  document.getElementById("job-modal").classList.add("open");
}

// Close job details
function closeJobDetail() {
  document.getElementById("job-modal").classList.remove("open");
}

// Submit application
function submitApplication() {
  if (!currentModalJob) return;

  const user = Storage.getCurrentUser();

  if (!user) {
    alert("Please sign in first to apply.");
    window.location.href = "login.html";
    return;
  }

  if (!Storage.isProfileComplete(user)) {
    alert("Your profile or CV link is incomplete. Redirecting to Profile page...");
    window.location.href = "profile.html";
    return;
  }

  user.applications = user.applications || [];

  const alreadyApplied = user.applications.some(
    (application) =>
      String(application.jobId) === String(currentModalJob.id)
  );

  if (alreadyApplied) {
    alert("You have already applied for this job.");
    return;
  }

  user.applications.unshift({
    jobId: currentModalJob.id,
    title: currentModalJob.title,
    company: currentModalJob.company,
    type: currentModalJob.type,
    date: new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }),
    status: "Applied"
  });

  Storage.setCurrentUser(user);

  closeJobDetail();
  renderJobCards();

  alert(`Application submitted to ${currentModalJob.company}!`);
}

// Display My Applications
function renderApplicationsList() {
  const user = Storage.getCurrentUser();

  if (!user) {
    window.location.href = "login.html";
    return;
  }

  const container = document.getElementById("applications-container");

  if (!container) return;

  const apps = user.applications || [];

  if (apps.length === 0) {
    container.innerHTML = `
      <div class="card">
        <p>
          No applications submitted yet.
          <a href="index.html">Explore vacancies</a>.
        </p>
      </div>
    `;
    return;
  }

  container.innerHTML = apps.map((app, idx) => `
    <div class="card" style="flex-direction:row; align-items:center; margin-bottom:12px; flex-wrap:wrap; gap:12px;">
      <div>
        <h3 style="font-size:1rem;">
          ${app.title}
          <span class="badge" style="margin-left:6px;">
            ${app.type}
          </span>
        </h3>

        <p style="font-size:0.85rem; color:#64748b;">
          ${app.company} • Applied on ${app.date}
        </p>
      </div>

      <div style="display:flex; align-items:center; gap:10px;">
        <span class="badge ${
          app.status === "Accepted"
            ? "badge-success"
            : app.status === "In Review"
              ? "badge-warning"
              : ""
        }">
          ${app.status}
        </span>

        <button
          onclick="simulateHrStatus(${idx})"
          class="btn"
          style="padding:6px 10px; font-size:0.78rem;">
          Simulate HR Update
        </button>
      </div>
    </div>
  `).join("");
}

// Simulate HR status
function simulateHrStatus(index) {
  const user = Storage.getCurrentUser();

  if (!user || !user.applications[index]) return;

  const flow = ["Applied", "In Review", "Accepted"];

  const currentStatus = flow.indexOf(
    user.applications[index].status
  );

  const nextStatus = flow[(currentStatus + 1) % flow.length];

  user.applications[index].status = nextStatus;

  Storage.setCurrentUser(user);

  renderApplicationsList();
}
