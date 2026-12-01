document.addEventListener("DOMContentLoaded", () => {
  const user = Storage.getCurrentUser();
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  document.getElementById("prof-name").value = user.name || "";
  document.getElementById("prof-phone").value = user.phone || "";
  document.getElementById("prof-edu").value = user.edu || "";
  document.getElementById("prof-skills").value = user.skills || "";
  document.getElementById("prof-cv").value = user.cv || "";
  updateStatusBadge(user);
});

function updateStatusBadge(user) {
  const badge = document.getElementById("status-badge");
  if (Storage.isProfileComplete(user)) {
    badge.textContent = "Complete";
    badge.className = "badge badge-success";
  } else {
    badge.textContent = "Incomplete";
    badge.className = "badge badge-warning";
  }
}

function handleSaveProfile(e) {
  e.preventDefault();
  const user = Storage.getCurrentUser();
  if (!user) return;

  user.name = document.getElementById("prof-name").value.trim();
  user.phone = document.getElementById("prof-phone").value.trim();
  user.edu = document.getElementById("prof-edu").value.trim();
  user.skills = document.getElementById("prof-skills").value.trim();
  user.cv = document.getElementById("prof-cv").value.trim();

  Storage.setCurrentUser(user);
  updateStatusBadge(user);
  alert("Profile and CV saved successfully!");
}