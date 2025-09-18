// Connect to Supabase
const SUPABASE_URL = "https://ppvavrolfoqlpcliszad.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBwdmF2cm9sZm9xbHBjbGlzemFkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgxMTM0OTcsImV4cCI6MjA3MzY4OTQ5N30.9fLokqEuY2rQKEXGT6AD79GRX2HbqIXvRr4PvlXPsZw";
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// DOM elements
const authSection = document.getElementById("auth-section");
const directorySection = document.getElementById("directory-section");
const eventsSection = document.getElementById("events-section");
const loginForm = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const signoutBtn = document.getElementById("signout-btn");

// --- AUTH ---
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = emailInput.value;
  const { error } = await supabase.auth.signInWithOtp({ email });
  if (error) {
    alert("Login failed: " + error.message);
  } else {
    alert("Check your email for the magic link!");
  }
});

signoutBtn.addEventListener("click", async () => {
  await supabase.auth.signOut();
  showAuth();
});

// --- Check session on load ---
async function checkSession() {
  const { data } = await supabase.auth.getSession();
  if (data.session) {
    showApp();
  } else {
    showAuth();
  }
}

function showAuth() {
  authSection.style.display = "block";
  directorySection.style.display = "none";
  eventsSection.style.display = "none";
  signoutBtn.style.display = "none";
}

function showApp() {
  authSection.style.display = "none";
  directorySection.style.display = "block";
  eventsSection.style.display = "block";
  signoutBtn.style.display = "inline-block";
  loadDirectory();
  loadEvents();
}

// --- Directory ---
async function loadDirectory() {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, graduation_year, current_title, current_company, avatar_url");

  const list = document.getElementById("directory-list");
  list.innerHTML = "";

  if (error) {
    list.innerHTML = "<p>Error loading directory.</p>";
    return;
  }

  data.forEach((p) => {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <strong>${p.full_name}</strong><br/>
      ${p.current_title || ""} at ${p.current_company || "—"}<br/>
      Class of ${p.graduation_year || "—"}
    `;
    list.appendChild(div);
  });
}

// --- Events ---
async function loadEvents() {
  const { data, error } = await supabase
    .from("events")
    .select("id, title, description, location, start_time");

  const list = document.getElementById("events-list");
  list.innerHTML = "";

  if (error) {
    list.innerHTML = "<p>Error loading events.</p>";
    return;
  }

  data.forEach((e) => {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <strong>${e.title}</strong><br/>
      ${e.description || ""}<br/>
      📍 ${e.location || "TBA"}<br/>
      🕒 ${e.start_time ? new Date(e.start_time).toLocaleString() : "TBA"}
    `;
    list.appendChild(div);
  });
}

// --- Listen for auth changes ---
supabase.auth.onAuthStateChange((_event, session) => {
  if (session) {
    showApp();
  } else {
    showAuth();
  }
});

// Run check on load
checkSession();
