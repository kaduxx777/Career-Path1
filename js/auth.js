function toggleAuthMode(mode) {
  const isLogin = mode === "login";
  document.getElementById("login-form").style.display = isLogin ? "block" : "none";
  document.getElementById("register-form").style.display = isLogin ? "none" : "block";
  document.getElementById("btn-tab-login").className = isLogin ? "btn btn-primary" : "btn";
  document.getElementById("btn-tab-register").className = !isLogin ? "btn btn-primary" : "btn";
}

function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById("reg-name").value.trim();
  const email = document.getElementById("reg-email").value.trim().toLowerCase();
  const password = document.getElementById("reg-password").value;

  const users = Storage.getUsers();
  if (users.some((u) => u.email === email)) {
    alert("Email is already registered. Please sign in.");
    return;
  }

  const newUser = { name, email, password, phone: "", edu: "", skills: "", cv: "", applications: [] };
  users.push(newUser);
  Storage.saveUsers(users);
  Storage.setCurrentUser(newUser);
  window.location.href = "index.html";
}

function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById("login-email").value.trim().toLowerCase();
  const password = document.getElementById("login-password").value;

  const user = Storage.getUsers().find((u) => u.email === email && u.password === password);
  if (!user) {
    alert("Invalid email or password.");
    return;
  }

  Storage.setCurrentUser(user);
  window.location.href = "index.html";
}