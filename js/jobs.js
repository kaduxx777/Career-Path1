let allJobs = [];
let activeCategory = "All";
let currentModalJob = null;

document.addEventListener("DOMContentLoaded", async () => {
  if (document.getElementById("jobs-grid")) {
    const res = await fetch("./data/jobs.json");
    allJobs = await res.json();
    renderJobCards();
  }

  if (document.getElementById("applications-container")) {
    renderApplicationsList();
  }
});

function filterCategory(category, btnEl) {
  activeCategory = category;
  document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("btn-primary"));
  btnEl.classList.add("btn-primary");
  renderJobCards();
}

function renderJobCards() {
  const grid = document.getElementById("jobs-grid");
  const keyword = (document.getElementById("search-input")?.value || "").toLowerCase();
  const user = Storage.getCurrentUser();
  const appliedIds = user ? (user.applications || []).map((a) => a.jobId) : [];

  const filtered = allJobs.filter((job) => {
    const matchCat = activeCategory === "All" || job.type === activeCategory;
    const matchText = job.title.toLowerCase().includes(keyword) || job.company.toLowerCase().includes(keyword);
    return matchCat && matchText;
  });

  const countLabel = document.getElementById("jobs-count");
  if (countLabel) countLabel.textContent = `Showing ${filtered.length} of ${allJobs.length} vacancies`;

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="card"><p style="color:#64748b;">No vacancies match your search or filter.</p></div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((job) => {
      const applied = appliedIds.includes(job.id);
      return `
        <div class="card">
          <div>
            <div style="display:flex; justify-content:space-between; margin-bottom:10px;">
              <span class="badge">${job.type}</span>
              ${applied ? '<span class="badge badge-success">Applied</span>' : ""}
            </div>
            <h3 style="font-size:1.05rem; margin-bottom:4px;">${job.title}</h3>
            <p style="font-size:0.9rem; font-weight:500;">${job.company}</p>
            <p style="font-size:0.8rem; color:#64748b; margin-top:2px;">${job.location}</p>
          </div>
          <div style="margin-top:16px; padding-top:12px; border-top:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:0.8rem; color:#475569;">${job.stipend}</span>
            <button onclick="openJobDetail(${job.id})" class="btn" style="padding:6px 12px; font-size:0.8rem;">View Details</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function openJobDetail(jobId) {
  currentModalJob = allJobs.find((j) => j.id === jobId);
  if (!currentModalJob) return;

  document.getElementById("m-type").textContent = currentModalJob.type;
  document.getElementById("m-title").textContent = currentModalJob.title;
  document.getElementById("m-company").textContent = `${currentModalJob.company} • ${currentModalJob.location}`;
  document.getElementById("m-desc").textContent = currentModalJob.desc;
  document.getElementById("m-req").textContent = currentModalJob.req;

  const user = Storage.getCurrentUser();
  const applyBtn = document.getElementById("m-apply-btn");
  const isApplied = user && (user.applications || []).some((a) => a.jobId === currentModalJob.id);

  applyBtn.disabled = isApplied;
  applyBtn.textContent = isApplied ? "Applied" : "1-Click Apply";
  document.getElementById("job-modal").classList.add("open");
}

function closeJobDetail() {
  document.getElementById("job-modal").classList.remove("open");
}

function submitApplication() {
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
  user.applications.unshift({
    jobId: currentModalJob.id,
    title: currentModalJob.title,
    company: currentModalJob.company,
    type: currentModalJob.type,
    date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    status: "Applied"
  });

  Storage.setCurrentUser(user);
  closeJobDetail();
  renderJobCards();
  alert(`Application submitted to ${currentModalJob.company}!`);
}

function renderApplicationsList() {
  const user = Storage.getCurrentUser();
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  const container = document.getElementById("applications-container");
  const apps = user.applications || [];

  if (apps.length === 0) {
    container.innerHTML = `<div class="card"><p>No applications submitted yet. <a href="index.html">Explore vacancies</a>.</p></div>`;
    return;
  }

  container.innerHTML = apps
    .map(
      (app, idx) => `
      <div class="card" style="flex-direction:row; align-items:center; margin-bottom:12px; flex-wrap:wrap; gap:12px;">
        <div>
          <h3 style="font-size:1rem;">${app.title} <span class="badge" style="margin-left:6px;">${app.type}</span></h3>
          <p style="font-size:0.85rem; color:#64748b;">${app.company} • Applied on ${app.date}</p>
        </div>
        <div style="display:flex; align-items:center; gap:10px;">
          <span class="badge ${app.status === "Accepted" ? "badge-success" : app.status === "In Review" ? "badge-warning" : ""}">${app.status}</span>
          <button onclick="simulateHrStatus(${idx})" class="btn" style="padding:6px 10px; font-size:0.78rem;">Simulate HR Update</button>
        </div>
      </div>
    `
    )
    .join("");
}

function simulateHrStatus(index) {
  const user = Storage.getCurrentUser();
  const flow = ["Applied", "In Review", "Accepted"];
  const next = flow[(flow.indexOf(user.applications[index].status) + 1) % flow.length];
  user.applications[index].status = next;
  Storage.setCurrentUser(user);
  renderApplicationsList();
}