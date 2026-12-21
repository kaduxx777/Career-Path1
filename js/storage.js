
const Storage = {
  getUsers() {
    return JSON.parse(localStorage.getItem("cp_users") || "[]");
  },

  saveUsers(users) {
    localStorage.setItem("cp_users", JSON.stringify(users));
  },

  getCurrentUser() {
    return JSON.parse(localStorage.getItem("cp_current_user") || "null");
  },

  setCurrentUser(user) {
    if (!user) {
      localStorage.removeItem("cp_current_user");
      return;
    }

    localStorage.setItem("cp_current_user", JSON.stringify(user));

    const users = this.getUsers();
    const index = users.findIndex((u) => u.email === user.email);

    if (index !== -1) {
      users[index] = user;
    } else {
      users.push(user);
    }

    this.saveUsers(users);
  },

  isProfileComplete(user) {
    return Boolean(
      user &&
      user.name &&
      user.phone &&
      user.edu &&
      user.skills &&
      user.cv
    );
  }
};

function renderNavbarAuth() {
  const container = document.getElementById("nav-auth");
  if (!container) return;

  const user = Storage.getCurrentUser();

  if (user) {
    container.innerHTML = `
      <span style="font-size:0.85rem; color:#475569; margin-right:10px;">
        Hi, <strong>${user.name.split(" ")[0]}</strong>
      </span>
      <button onclick="logoutUser()" class="btn" style="padding:6px 12px; font-size:0.8rem;">
        Logout
      </button>
    `;
  } else {
    container.innerHTML = `
      <a href="login.html" class="btn btn-primary" style="padding:7px 14px;">
        Sign In
      </a>
    `;
  }
}

function logoutUser() {
  Storage.setCurrentUser(null);
  window.location.href = "index.html";
}

document.addEventListener("DOMContentLoaded", renderNavbarAuth);
