/* ═══════════════════════════════════════════════════
   🦄 CampusPulse AI — Unicorn Edition
   Fully functional JS with magical particles & charts
   ═══════════════════════════════════════════════════ */

const STORAGE_KEYS = {
  users: "campusPulseUsers",
  currentUser: "campusPulseCurrentUser",
  theme: "campusPulseTheme"
};

const appState = {
  users: [],
  currentUser: null,
  opportunities: {},
  charts: { match: null, type: null },
  filters: {
    search: "",
    type: "all",
    difficulty: "all",
    category: "all"
  },
  selectedOpportunity: null
};

/* ── Floating Unicorn Particles ── */
function initParticles() {
  const canvas = document.getElementById("particleCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let particles = [];
  const PARTICLE_COUNT = 50;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  const unicornColors = [
    "rgba(255, 110, 180, 0.5)",
    "rgba(180, 74, 255, 0.5)",
    "rgba(110, 198, 255, 0.4)",
    "rgba(68, 238, 187, 0.4)",
    "rgba(255, 235, 59, 0.4)",
    "rgba(255, 107, 107, 0.4)"
  ];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 3 + 1,
      speedX: (Math.random() - 0.5) * 0.4,
      speedY: (Math.random() - 0.5) * 0.3,
      color: unicornColors[Math.floor(Math.random() * unicornColors.length)],
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: Math.random() * 0.02 + 0.01
    });
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.x += p.speedX;
      p.y += p.speedY;
      p.pulse += p.pulseSpeed;

      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      const scale = 0.5 + Math.sin(p.pulse) * 0.5;
      const size = p.size * (0.8 + scale * 0.4);

      ctx.beginPath();
      ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();

      // Sparkle glow
      ctx.beginPath();
      ctx.arc(p.x, p.y, size * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = p.color.replace(/[\d.]+\)$/, (0.08 + scale * 0.06).toFixed(2) + ")");
      ctx.fill();
    });
    requestAnimationFrame(animate);
  }
  animate();
}

/* ── Initialization ── */
function init() {
  appState.users = JSON.parse(localStorage.getItem(STORAGE_KEYS.users) || "[]");
  appState.currentUser = JSON.parse(localStorage.getItem(STORAGE_KEYS.currentUser) || "null");
  appState.opportunities = buildOpportunities();
  bindEvents();
  applyStoredTheme();
  initParticles();

  setTimeout(() => {
    document.getElementById("loading").classList.add("hidden");
  }, 1200);

  if (appState.currentUser) {
    renderDashboard();
  } else {
    showAuth();
  }
}

/* ── Event bindings ── */
function bindEvents() {
  document.getElementById("showLoginBtn").addEventListener("click", () => switchAuthMode("login"));
  document.getElementById("showSignupBtn").addEventListener("click", () => switchAuthMode("signup"));
  document.getElementById("loginForm").addEventListener("submit", handleLogin);
  document.getElementById("signupForm").addEventListener("submit", handleSignup);

  document.getElementById("themeToggle").addEventListener("click", toggleTheme);
  document.getElementById("profileButton").addEventListener("click", openProfileModal);
  document.getElementById("closeProfileModal").addEventListener("click", closeProfileModal);
  document.getElementById("closeOpportunityModal").addEventListener("click", closeOpportunityModal);
  document.getElementById("profileForm").addEventListener("submit", saveProfile);
  document.getElementById("notificationButton").addEventListener("click", () => showToast("🦄 You have 3 magical recommendations waiting!"));

  document.getElementById("searchInput").addEventListener("input", (event) => {
    appState.filters.search = event.target.value.trim().toLowerCase();
    renderAllLists();
  });

  document.getElementById("typeFilter").addEventListener("change", (event) => {
    appState.filters.type = event.target.value;
    renderAllLists();
  });

  document.getElementById("difficultyFilter").addEventListener("change", (event) => {
    appState.filters.difficulty = event.target.value;
    renderAllLists();
  });

  document.getElementById("categoryFilter").addEventListener("change", (event) => {
    appState.filters.category = event.target.value;
    renderAllLists();
  });

  document.getElementById("resumeUpload").addEventListener("change", handleResumeUpload);
  document.getElementById("analyzeResumeBtn").addEventListener("click", analyzeResume);
  document.getElementById("resumeText").addEventListener("input", analyzeResume);
  document.getElementById("resumeSkills").addEventListener("input", analyzeResume);
  document.getElementById("resumeProjects").addEventListener("input", analyzeResume);
  document.getElementById("resumeCerts").addEventListener("input", analyzeResume);
  document.getElementById("resumeEducation").addEventListener("input", analyzeResume);

  document.addEventListener("click", handleCardActions);
  document.addEventListener("click", (event) => {
    if (event.target.classList.contains("modal")) {
      closeProfileModal();
      closeOpportunityModal();
    }
  });

  // Smooth scroll for nav links
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", (e) => {
      document.querySelectorAll(".nav-link").forEach((l) => l.classList.remove("active"));
      e.currentTarget.classList.add("active");
    });
  });
}

/* ── Auth mode switching ── */
function switchAuthMode(mode) {
  document.querySelectorAll(".auth-form").forEach((form) => form.classList.remove("active"));
  document.querySelectorAll(".pill").forEach((pill) => pill.classList.remove("active"));
  if (mode === "login") {
    document.getElementById("loginForm").classList.add("active");
    document.getElementById("showLoginBtn").classList.add("active");
  } else {
    document.getElementById("signupForm").classList.add("active");
    document.getElementById("showSignupBtn").classList.add("active");
  }
}

/* ── Login handler ── */
function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  const user = appState.users.find((entry) => entry.email === email && entry.password === password);
  if (!user) {
    showToast("🦄 No account found. Try signing up first!");
    return;
  }

  appState.currentUser = user;
  localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(user));
  renderDashboard();
  showToast(`✨ Welcome back, ${user.name.split(" ")[0]}! Magic awaits!`);
}

/* ── Signup handler ── */
function handleSignup(event) {
  event.preventDefault();
  const name = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim();
  const password = document.getElementById("signupPassword").value;

  if (!name || !email || !password) {
    showToast("🦄 Please complete all fields to unlock your magic.");
    return;
  }

  if (appState.users.some((entry) => entry.email === email)) {
    showToast("💫 An account already exists with that email.");
    return;
  }

  const newUser = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    name,
    email,
    password,
    branch: "Computer Science",
    year: 3,
    cgpa: 8.5,
    skills: ["JavaScript", "Python", "UI/UX", "Product Thinking"],
    interests: ["AI", "Startups", "Design"],
    careerDomain: "Product Engineering",
    savedIds: [],
    resume: {
      text: "",
      skills: "",
      projects: "",
      certs: "",
      education: ""
    },
    theme: "dark"
  };

  appState.users.push(newUser);
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(appState.users));
  appState.currentUser = newUser;
  localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(newUser));
  renderDashboard();
  showToast(`🦄 Magical account created for ${name}! Welcome aboard!`);
}

/* ── Show auth screen ── */
function showAuth() {
  document.getElementById("authScreen").classList.remove("hidden");
  document.getElementById("appShell").classList.add("hidden");
}

/* ── Render full dashboard ── */
function renderDashboard() {
  document.getElementById("authScreen").classList.add("hidden");
  document.getElementById("appShell").classList.remove("hidden");
  applyStoredTheme();
  populateProfileFields();
  renderProfileSummary();
  renderHeroSummary();
  renderStats();
  renderRecommended();
  renderAllLists();
  renderSaved();
  renderEvents();
  renderNotifications();
  analyzeResume();
  renderCharts();
  setInterval(updateCountdowns, 1000);
}

/* ── Populate profile fields ── */
function populateProfileFields() {
  if (!appState.currentUser) return;
  document.getElementById("profileName").value = appState.currentUser.name || "";
  document.getElementById("profileBranch").value = appState.currentUser.branch || "";
  document.getElementById("profileYear").value = appState.currentUser.year || "";
  document.getElementById("profileCGPA").value = appState.currentUser.cgpa || "";
  document.getElementById("profileSkills").value = (appState.currentUser.skills || []).join(", ");
  document.getElementById("profileInterests").value = (appState.currentUser.interests || []).join(", ");
  document.getElementById("profileDomain").value = appState.currentUser.careerDomain || "";
}

/* ── Profile summary ── */
function renderProfileSummary() {
  const user = appState.currentUser;
  document.getElementById("welcomeTitle").textContent = `✨ Welcome back, ${user.name.split(" ")[0]}`;
  document.getElementById("sidebarName").textContent = user.name;
  document.getElementById("heroSubtitle").textContent = `${user.careerDomain || "Career growth"} is your current focus. We're matching you with magical, relevant opportunities now.`;

  const completion = getProfileCompletion(user);
  document.getElementById("profileCompletionPercent").textContent = `${completion}%`;
  document.getElementById("profileCompletionBar").style.width = `${completion}%`;
  document.getElementById("sidebarProgress").style.width = `${completion}%`;
  document.getElementById("sidebarSummary").textContent = completion < 100 ? "Complete your profile for stronger unicorn matches. ✨" : "Your profile is fully enchanted for smart recommendations! 🦄";
}

/* ── Hero summary ── */
function renderHeroSummary() {
  const recommendations = getRecommendedOpportunities();
  const saved = (appState.currentUser.savedIds || []).length;
  const deadlines = getAllOpportunities().filter((opp) => new Date(opp.deadline) > new Date()).length;
  document.getElementById("statSaved").textContent = saved;
  document.getElementById("statMatches").textContent = `${recommendations[0]?.matchPercentage || 84}%`;
  document.getElementById("statDeadline").textContent = deadlines;
}

/* ── Stats counters ── */
function renderStats() {
  const all = getAllOpportunities();
  document.getElementById("recommendedCount").textContent = getRecommendedOpportunities().length;
  document.getElementById("activeCount").textContent = all.length;
  document.getElementById("eventsCount").textContent = appState.opportunities.events.length;
}

/* ── Recommended list ── */
function renderRecommended() {
  const list = document.getElementById("recommendedList");
  const recommendations = getRecommendedOpportunities().slice(0, 4);
  list.innerHTML = recommendations.map((opp) => renderOpportunityCard(opp, true)).join("");
}

/* ── All opportunity lists ── */
function renderAllLists() {
  renderTypeList("internship", document.getElementById("internshipList"));
  renderTypeList("hackathon", document.getElementById("hackathonList"));
  renderTypeList("scholarship", document.getElementById("scholarshipList"));
  renderTypeList("workshop", document.getElementById("workshopList"));
  renderTypeList("certification", document.getElementById("certificationList"));
  renderTypeList("event", document.getElementById("eventList"));
  renderRecent();
  renderEvents();
  renderEligibilityPanel();
}

function renderTypeList(type, container) {
  const opportunities = getFilteredOpportunities(type);
  container.innerHTML = opportunities.slice(0, 4).map((opp) => renderOpportunityCard(opp, false)).join("");
}

/* ── Saved list ── */
function renderSaved() {
  const savedList = document.getElementById("savedList");
  const savedOps = getAllOpportunities().filter((opp) => (appState.currentUser.savedIds || []).includes(opp.id));
  savedList.innerHTML = savedOps.length
    ? savedOps.map((opp) => renderSavedRow(opp)).join("")
    : '<div class="stack-item"><p class="muted">💜 No opportunities saved yet. Bookmark a card to build your magical shortlist!</p></div>';
}

/* ── Recent list ── */
function renderRecent() {
  const recentList = document.getElementById("recentList");
  const recent = getAllOpportunities()
    .slice()
    .sort((a, b) => new Date(b.postedAt) - new Date(a.postedAt))
    .slice(0, 4);
  recentList.innerHTML = recent.map((opp) => `
    <div class="stack-item">
      <div>
        <strong>${opp.title}</strong>
        <p class="muted">${opp.organization} • ${opp.location}</p>
      </div>
      <span class="pill-chip">📅 ${formatDate(opp.deadline)}</span>
    </div>
  `).join("");
}

/* ── Events ── */
function renderEvents() {
  const events = appState.opportunities.events;
  document.getElementById("eventCards").innerHTML = events.slice(0, 6).map((event) => renderOpportunityCard(event, false)).join("");
  document.getElementById("eventList").innerHTML = events.slice(0, 4).map((event) => renderOpportunityCard(event, false)).join("");
}

/* ── Notifications ── */
function renderNotifications() {
  const notifications = [
    { title: "🌟 Profile boost ready", text: "Add one more skill to unlock 12% more magical matches.", time: "2m ago" },
    { title: "💫 Fresh internship alert", text: "3 new internships match your unicorn profile.", time: "15m ago" },
    { title: "🎪 Workshop reminder", text: "Designing for AI is starting in 4 hours.", time: "1h ago" },
    { title: "🦄 New hackathon!", text: "AI Buildathon just dropped — perfect for your skills.", time: "3h ago" }
  ];

  document.getElementById("notificationList").innerHTML = notifications.map((item) => `
    <div class="stack-item">
      <div>
        <strong>${item.title}</strong>
        <p class="muted">${item.text}</p>
      </div>
      <span class="pill-chip">${item.time}</span>
    </div>
  `).join("");
}

/* ── Eligibility panel ── */
function renderEligibilityPanel() {
  const panel = document.getElementById("eligibilityPanel");
  const opportunities = getRecommendedOpportunities().slice(0, 5);
  panel.innerHTML = opportunities.map((opp) => {
    const eligibility = getEligibilityStatus(opp);
    const missing = getMissingSkills(opp);
    return `
      <div class="stack-item">
        <div>
          <strong>${opp.title}</strong>
          <p class="muted">${eligibility === "Eligible" ? "✅" : "⚠️"} ${eligibility} • Missing: ${missing.join(", ") || "None"}</p>
        </div>
        <span class="pill-chip">${opp.difficulty}</span>
      </div>
    `;
  }).join("");
}

/* ── Opportunity card renderer ── */
function renderOpportunityCard(opp, featured) {
  const match = computeMatch(opp);
  const eligible = getEligibilityStatus(opp);
  const missing = getMissingSkills(opp);
  const saved = (appState.currentUser.savedIds || []).includes(opp.id);

  const typeEmoji = {
    internship: "💼",
    hackathon: "🚀",
    scholarship: "🎓",
    workshop: "🔧",
    certification: "📜",
    event: "🎪"
  };

  return `
    <article class="opportunity-card ${featured ? "featured" : ""}">
      <div class="card-top">
        <div class="pill-row">
          <span class="pill-chip">${opp.category}</span>
          <span class="pill-chip">${typeEmoji[opp.type] || "✦"} ${opp.type}</span>
        </div>
        <button class="icon-btn save-btn ${saved ? "active" : ""}" data-action="save" data-id="${opp.id}">${saved ? "💜" : "🤍"}</button>
      </div>
      <div>
        <h4>${opp.title}</h4>
        <p class="muted">${opp.organization} • ${opp.location}</p>
      </div>
      <div class="pill-row">
        <span class="match-badge">🌟 ${match}% match</span>
        <span class="pill-chip">${eligible === "Eligible" ? "✅" : "⚠️"} ${eligible}</span>
      </div>
      <p class="muted">${opp.description}</p>
      <div class="skill-row">${opp.requiredSkills.slice(0, 4).map((skill) => `<span class="skill-chip">${skill}</span>`).join("")}</div>
      <div class="pill-row">
        <span class="pill-chip">📅 Deadline: ${formatDate(opp.deadline)}</span>
        <span class="pill-chip">${opp.difficulty}</span>
      </div>
      <div class="pill-row">
        <span class="pill-chip">🔑 Missing: ${missing.slice(0, 2).join(", ") || "None"}</span>
      </div>
      <div class="card-actions">
        <button class="btn secondary" data-action="view" data-id="${opp.id}">👁️ View</button>
        <button class="btn primary" data-action="apply" data-id="${opp.id}">✨ Apply</button>
      </div>
    </article>
  `;
}

/* ── Saved row renderer ── */
function renderSavedRow(opp) {
  return `
    <div class="stack-item">
      <div>
        <strong>💜 ${opp.title}</strong>
        <p class="muted">${opp.organization} • ${opp.location}</p>
      </div>
      <button class="btn secondary" data-action="view" data-id="${opp.id}">Open</button>
    </div>
  `;
}

/* ── Card action handler ── */
function handleCardActions(event) {
  const target = event.target.closest("button[data-action]");
  if (!target) return;
  const action = target.dataset.action;
  const id = target.dataset.id;

  if (action === "save") {
    toggleSave(id);
  } else if (action === "view") {
    openOpportunityModal(id);
  } else if (action === "apply") {
    const opp = getAllOpportunities().find((entry) => entry.id === id);
    showToast(`✨ Application draft created for ${opp?.title || "this opportunity"}!`);
  }
}

/* ── Save toggle ── */
function toggleSave(id) {
  if (!appState.currentUser) return;
  const savedIds = new Set(appState.currentUser.savedIds || []);
  if (savedIds.has(id)) {
    savedIds.delete(id);
    showToast("💔 Removed from saved list.");
  } else {
    savedIds.add(id);
    showToast("💜 Added to your magical saved list!");
  }
  appState.currentUser.savedIds = Array.from(savedIds);
  persistUser();
  renderSaved();
  renderRecommended();
  renderAllLists();
  renderHeroSummary();
}

/* ── Opportunity modal ── */
function openOpportunityModal(id) {
  const opp = getAllOpportunities().find((entry) => entry.id === id);
  if (!opp) return;
  appState.selectedOpportunity = opp;
  document.getElementById("modalTitle").textContent = opp.title;

  const match = computeMatch(opp);
  const typeEmoji = {
    internship: "💼", hackathon: "🚀", scholarship: "🎓",
    workshop: "🔧", certification: "📜", event: "🎪"
  };

  document.getElementById("modalContent").innerHTML = `
    <div class="pill-row">
      <span class="pill-chip">${typeEmoji[opp.type] || "✦"} ${opp.type}</span>
      <span class="pill-chip">${opp.organization}</span>
      <span class="pill-chip">📍 ${opp.location}</span>
      <span class="pill-chip">📅 Deadline: ${formatDate(opp.deadline)}</span>
      <span class="match-badge">🌟 ${match}% match</span>
    </div>
    <p>${opp.description}</p>
    <h4>🔮 Why it fits</h4>
    <p>${getEligibilityStatus(opp) === "Eligible" ? "✅" : "⚠️"} ${getEligibilityStatus(opp)} • Missing: ${getMissingSkills(opp).join(", ") || "No missing skills — you're perfectly matched! 🦄"}</p>
    <h4>🛠️ Skills required</h4>
    <div class="skill-row">${opp.requiredSkills.map((skill) => `<span class="skill-chip">${skill}</span>`).join("")}</div>
    <h4>📋 Eligibility</h4>
    <p>${opp.eligibility}</p>
    <div class="card-actions">
      <button class="btn primary" data-action="apply" data-id="${opp.id}">✨ Apply Now</button>
    </div>
  `;
  document.getElementById("opportunityModal").classList.remove("hidden");
}

function closeOpportunityModal() {
  document.getElementById("opportunityModal").classList.add("hidden");
}

/* ── Profile modal ── */
function openProfileModal() {
  populateProfileFields();
  document.getElementById("profileModal").classList.remove("hidden");
}

function closeProfileModal() {
  document.getElementById("profileModal").classList.add("hidden");
}

/* ── Save profile ── */
function saveProfile(event) {
  event.preventDefault();
  const user = appState.currentUser;
  if (!user) return;
  user.name = document.getElementById("profileName").value.trim();
  user.branch = document.getElementById("profileBranch").value.trim();
  user.year = Number(document.getElementById("profileYear").value || 1);
  user.cgpa = Number(document.getElementById("profileCGPA").value || 0);
  user.skills = document.getElementById("profileSkills").value.split(",").map((entry) => entry.trim()).filter(Boolean);
  user.interests = document.getElementById("profileInterests").value.split(",").map((entry) => entry.trim()).filter(Boolean);
  user.careerDomain = document.getElementById("profileDomain").value.trim();
  persistUser();
  renderDashboard();
  closeProfileModal();
  showToast("🦄 Profile updated with magical enhancements!");
}

/* ── Resume upload ── */
function handleResumeUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function () {
    document.getElementById("resumeText").value = reader.result;
    appState.currentUser.resume.text = reader.result;
    persistUser();
    analyzeResume();
  };
  reader.readAsText(file);
}

/* ── Resume analysis ── */
function analyzeResume() {
  if (!appState.currentUser) return;
  const text = document.getElementById("resumeText").value.toLowerCase();
  const skills = document.getElementById("resumeSkills").value.toLowerCase();
  const projects = document.getElementById("resumeProjects").value.toLowerCase();
  const certs = document.getElementById("resumeCerts").value.toLowerCase();
  const education = document.getElementById("resumeEducation").value.toLowerCase();

  const keywordHits = ["python", "javascript", "react", "sql", "ai", "product", "figma", "data", "cloud", "ui", "ux", "research"].filter((term) => text.includes(term) || skills.includes(term));
  const educationScore = education ? 18 : 0;
  const skillsScore = skills ? Math.min(26, skills.split(",").length * 5) : 0;
  const projectScore = projects ? Math.min(22, Math.max(8, projects.split(",").length * 6)) : 0;
  const certScore = certs ? Math.min(18, certs.split(",").length * 6) : 0;
  const keywordScore = Math.min(16, keywordHits.length * 2);
  const rawScore = educationScore + skillsScore + projectScore + certScore + keywordScore;
  const score = Math.min(100, rawScore);

  const scoreEl = document.getElementById("resumeScore");
  scoreEl.textContent = `${score}`;
  scoreEl.style.background = `conic-gradient(
    #ff6eb4 0deg,
    #b44aff ${score * 1.8}deg,
    #6ec6ff ${score * 3.6}deg,
    rgba(200, 140, 255, 0.1) ${score * 3.6}deg
  )`;

  const suggestions = [];
  if (score < 60) suggestions.push("🔮 Add at least 3 measurable projects and one certification to strengthen your profile.");
  if (!skills) suggestions.push("⚡ List your strongest technical and soft skills in a clear comma-separated format.");
  if (!projects) suggestions.push("🚀 Describe your best projects using impact-oriented language.");
  if (!certs) suggestions.push("📜 Include relevant certifications to stand out in applications.");
  if (!education) suggestions.push("🎓 Mention your current academic background and focus area.");
  if (score >= 70) suggestions.push("✨ Your resume already looks magical! Highlight leadership and outcomes in each bullet.");

  document.getElementById("resumeSuggestions").innerHTML = suggestions.map((item) => `<div class="suggestion-item">${item}</div>`).join("");

  appState.currentUser.resume = { text, skills, projects, certs, education };
  persistUser();
}

/* ── Charts ── */
function renderCharts() {
  const unicornColors = [
    "#ff6eb4", "#b44aff", "#6ec6ff", "#44eebb", "#ffeb3b", "#ff6b6b",
    "#e040fb", "#7c4dff", "#40c4ff"
  ];

  // Destroy existing charts
  if (appState.charts.match) appState.charts.match.destroy();
  if (appState.charts.type) appState.charts.type.destroy();

  // Match distribution chart
  const recommended = getRecommendedOpportunities();
  const matchLabels = recommended.slice(0, 6).map((o) => o.title.substring(0, 18) + "…");
  const matchData = recommended.slice(0, 6).map((o) => o.matchPercentage);

  const matchCtx = document.getElementById("matchChart").getContext("2d");
  appState.charts.match = new Chart(matchCtx, {
    type: "bar",
    data: {
      labels: matchLabels,
      datasets: [{
        label: "Match %",
        data: matchData,
        backgroundColor: unicornColors.slice(0, 6),
        borderColor: unicornColors.slice(0, 6).map(c => c + "cc"),
        borderWidth: 2,
        borderRadius: 12,
        borderSkipped: false
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          labels: { color: "#c4a8e8", font: { family: "Outfit" } }
        },
        title: {
          display: true,
          text: "🌟 Top Match Scores",
          color: "#f0e6ff",
          font: { size: 16, family: "Outfit", weight: 700 }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: { color: "#c4a8e8", font: { family: "Outfit" } },
          grid: { color: "rgba(200, 140, 255, 0.08)" }
        },
        x: {
          ticks: { color: "#c4a8e8", font: { family: "Outfit", size: 10 } },
          grid: { color: "rgba(200, 140, 255, 0.05)" }
        }
      }
    }
  });

  // Type distribution chart
  const types = ["internship", "hackathon", "scholarship", "workshop", "certification", "event"];
  const typeCounts = types.map((t) => appState.opportunities[t + "s"]?.length || appState.opportunities[t === "event" ? "events" : t + "s"]?.length || 0);

  // Fix: events is "events" not "events"
  const fixedCounts = [
    appState.opportunities.internships.length,
    appState.opportunities.hackathons.length,
    appState.opportunities.scholarships.length,
    appState.opportunities.workshops.length,
    appState.opportunities.certifications.length,
    appState.opportunities.events.length
  ];

  const typeCtx = document.getElementById("typeChart").getContext("2d");
  appState.charts.type = new Chart(typeCtx, {
    type: "doughnut",
    data: {
      labels: ["💼 Internships", "🚀 Hackathons", "🎓 Scholarships", "🔧 Workshops", "📜 Certifications", "🎪 Events"],
      datasets: [{
        data: fixedCounts,
        backgroundColor: unicornColors.slice(0, 6),
        borderColor: "rgba(13, 2, 33, 0.8)",
        borderWidth: 3,
        hoverOffset: 12
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: "#c4a8e8",
            font: { family: "Outfit", size: 11 },
            padding: 14,
            usePointStyle: true,
            pointStyleWidth: 12
          }
        },
        title: {
          display: true,
          text: "🦄 Opportunity Types",
          color: "#f0e6ff",
          font: { size: 16, family: "Outfit", weight: 700 }
        }
      }
    }
  });
}

/* ── Theme toggle ── */
function toggleTheme() {
  const current = document.body.dataset.theme || document.documentElement.dataset.theme || "dark";
  const nextTheme = current === "light" ? "dark" : "light";
  document.body.dataset.theme = nextTheme;
  document.documentElement.dataset.theme = nextTheme;
  if (appState.currentUser) {
    appState.currentUser.theme = nextTheme;
    persistUser();
  }
  localStorage.setItem(STORAGE_KEYS.theme, nextTheme);
  document.getElementById("themeToggle").textContent = nextTheme === "light" ? "🌙" : "☀️";
  // Re-render charts for theme
  if (appState.charts.match || appState.charts.type) {
    renderCharts();
  }
}

function applyStoredTheme() {
  const savedTheme = localStorage.getItem(STORAGE_KEYS.theme) || (appState.currentUser?.theme || "dark");
  document.body.dataset.theme = savedTheme;
  document.documentElement.dataset.theme = savedTheme;
  document.getElementById("themeToggle").textContent = savedTheme === "light" ? "🌙" : "☀️";
}

/* ── Persist user data ── */
function persistUser() {
  if (!appState.currentUser) return;
  const index = appState.users.findIndex((user) => user.id === appState.currentUser.id);
  if (index >= 0) {
    appState.users[index] = appState.currentUser;
  }
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(appState.users));
  localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(appState.currentUser));
}

/* ── Toast notifications ── */
function showToast(message) {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(8px) scale(0.95)";
    toast.style.transition = "all 0.3s ease";
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

/* ── Countdown updater ── */
function updateCountdowns() {
  document.querySelectorAll(".pill-chip").forEach((chip) => {
    if (!chip.textContent.includes("Deadline:")) return;
    const deadline = chip.textContent.replace(/📅\s*Deadline:\s*/, "").trim();
    if (deadline === "Invalid Date") return;
  });
}

/* ── Utility functions ── */
function getProfileCompletion(user) {
  const fields = [user.name, user.branch, user.year, user.cgpa, user.skills?.length, user.interests?.length, user.careerDomain];
  const filled = fields.filter(Boolean).length;
  return Math.round((filled / 7) * 100);
}

function computeMatch(opp) {
  const profileSkills = (appState.currentUser?.skills || []).map((skill) => skill.toLowerCase());
  const requiredSkills = (opp.requiredSkills || []).map((skill) => skill.toLowerCase());
  const matched = requiredSkills.filter((skill) => profileSkills.includes(skill)).length;
  const base = Math.min(95, Math.round((matched / Math.max(requiredSkills.length, 1)) * 100));
  const domainBoost = appState.currentUser?.careerDomain?.toLowerCase().includes(opp.category.toLowerCase()) ? 6 : 0;
  const cgpaBoost = (appState.currentUser?.cgpa || 0) > 8.0 ? 4 : 0;
  return Math.min(98, base + domainBoost + cgpaBoost);
}

function getRecommendedOpportunities() {
  return getAllOpportunities()
    .map((opp) => ({ ...opp, matchPercentage: computeMatch(opp) }))
    .sort((a, b) => b.matchPercentage - a.matchPercentage)
    .slice(0, 8);
}

function getFilteredOpportunities(type) {
  let items = type === "all" ? getAllOpportunities() : getAllOpportunities().filter((opp) => opp.type === type);
  const search = appState.filters.search;
  const difficulty = appState.filters.difficulty;
  const category = appState.filters.category;

  if (search) {
    items = items.filter((opp) => [opp.title, opp.organization, opp.description, ...opp.requiredSkills].join(" ").toLowerCase().includes(search));
  }
  if (difficulty !== "all") {
    items = items.filter((opp) => opp.difficulty === difficulty);
  }
  if (category !== "all") {
    items = items.filter((opp) => opp.category === category);
  }
  return items;
}

function getMissingSkills(opp) {
  const userSkills = (appState.currentUser?.skills || []).map((skill) => skill.toLowerCase());
  return (opp.requiredSkills || []).filter((skill) => !userSkills.includes(skill.toLowerCase()));
}

function getEligibilityStatus(opp) {
  const cgpa = appState.currentUser?.cgpa || 0;
  const year = appState.currentUser?.year || 1;
  const missing = getMissingSkills(opp);
  const eligible = cgpa >= opp.minCgpa && year >= opp.minYear && missing.length <= 3;
  return eligible ? "Eligible" : "Needs review";
}

function getAllOpportunities() {
  const list = [
    ...appState.opportunities.internships,
    ...appState.opportunities.hackathons,
    ...appState.opportunities.scholarships,
    ...appState.opportunities.workshops,
    ...appState.opportunities.certifications,
    ...appState.opportunities.events
  ];
  return list;
}

/* ── Data builder ── */
function buildOpportunities() {
  return {
    internships: buildGeneratedOpportunities("internship", 30, {
      categories: ["Engineering", "Product", "Data", "Design", "Research"],
      organizations: ["Google", "Microsoft", "Infosys", "Adobe", "NVIDIA", "CRED", "Flipkart", "LinkedIn", "Notion", "Stripe"],
      locations: ["Bengaluru", "Hyderabad", "Remote", "Mumbai", "Pune", "Delhi", "Chennai"],
      titles: ["Software Engineering Intern", "Product Analyst Intern", "Data Science Intern", "UX Research Intern", "Cloud Engineering Intern", "AI Platform Intern", "Frontend Developer Intern", "Security Analyst Intern", "Mobile Engineering Intern", "Growth Intern"],
      skillsPool: ["JavaScript", "Python", "React", "SQL", "UI/UX", "Machine Learning", "Cloud", "Data Analysis", "Node.js", "Figma"],
      difficultyPool: ["Beginner", "Intermediate", "Advanced"]
    }),
    hackathons: buildGeneratedOpportunities("hackathon", 20, {
      categories: ["Product", "Engineering", "Data", "Business"],
      organizations: ["HackOn", "CampusLabs", "CodeSprint", "BuildHub", "DevNation", "CreaTech"],
      locations: ["Hybrid", "Bengaluru", "Delhi", "Remote", "Mumbai"],
      titles: ["AI Buildathon", "Climate Tech Sprint", "Fintech Hacknight", "Health Innovation Hack", "Campus App Challenge", "Open Source Weekend", "BioDesign Hackathon", "Deep Tech Sprint", "Startup Pitchathon", "Space Tech Challenge"],
      skillsPool: ["React", "Python", "AI", "Figma", "SQL", "Cloud", "Testing", "UI/UX", "Data", "Product"],
      difficultyPool: ["Intermediate", "Advanced"]
    }),
    scholarships: buildGeneratedOpportunities("scholarship", 20, {
      categories: ["Research", "Wellness", "Business", "Engineering"],
      organizations: ["SHE-Codes", "Global Scholars", "Innovation Fund", "Merit Circle", "Future Leaders Fund"],
      locations: ["Global", "India", "Remote", "Bengaluru"],
      titles: ["Women in Tech Scholarship", "Leadership Excellence Grant", "STEM Access Scholarship", "Community Impact Fellowship", "Merit Aid Award", "Social Innovation Scholarship", "Research Excellence Grant", "Accessibility Enablement Fellowship", "Design Leadership Scholarship", "Entrepreneurship Seed Grant"],
      skillsPool: ["Communication", "Leadership", "Research", "Community", "Presentation", "Analytics", "Innovation"],
      difficultyPool: ["Beginner", "Intermediate"]
    }),
    workshops: buildGeneratedOpportunities("workshop", 20, {
      categories: ["Design", "Engineering", "Business", "Wellness"],
      organizations: ["DesignLab", "Founders Circle", "SkillForge", "Campus Connect", "LearnLoop"],
      locations: ["Online", "Bengaluru", "Pune", "Delhi", "Mumbai"],
      titles: ["AI Productivity Workshop", "Product Design Sprint", "Resume Storytelling Lab", "Cloud Computing Bootcamp", "Data Visualization Masterclass", "Career Growth with AI", "Leadership for Builders", "UX Research Essentials", "Interview Prep Session", "Community Building Forum"],
      skillsPool: ["Communication", "Presentation", "Design", "AI", "Analytics", "Leadership", "Research"],
      difficultyPool: ["Beginner", "Intermediate"]
    }),
    certifications: buildGeneratedOpportunities("certification", 20, {
      categories: ["Engineering", "Data", "Business", "Design"],
      organizations: ["Coursera", "Google", "Microsoft", "AWS", "IBM", "LinkedIn Learning"],
      locations: ["Online", "Hybrid"],
      titles: ["Google Data Analytics", "Microsoft Azure AI", "AWS Cloud Practitioner", "UX Design Certificate", "Product Management Certificate", "Python for Data Science", "Prompt Engineering Certification", "Machine Learning Essentials", "Figma Certification", "Project Management Foundations"],
      skillsPool: ["Analytics", "Cloud", "AI", "Design", "Product", "Python", "SQL", "Project Management"],
      difficultyPool: ["Beginner", "Intermediate"]
    }),
    events: buildGeneratedOpportunities("event", 20, {
      categories: ["Engineering", "Research", "Business", "Wellness"],
      organizations: ["CampusTech", "Alumni Network", "Innovation Hub", "Student Affairs", "Startup Club"],
      locations: ["Main Campus", "Library Hall", "Innovation Center", "Online"],
      titles: ["AI & Society Panel", "Founder Meetup", "Open Source Day", "Resume Clinic", "Networking Mixer", "Career Fair", "Design Systems Session", "Data Science Salon", "Wellness for Builders", "Startup Launch Lab"],
      skillsPool: ["Networking", "Communication", "Product", "AI", "Leadership", "Research", "Design"],
      difficultyPool: ["Beginner", "Intermediate"]
    })
  };
}

function buildGeneratedOpportunities(type, count, config) {
  return Array.from({ length: count }, (_, index) => {
    const title = config.titles[index % config.titles.length];
    const organization = config.organizations[index % config.organizations.length];
    const location = config.locations[index % config.locations.length];
    const category = config.categories[index % config.categories.length];
    const requiredSkills = [
      config.skillsPool[index % config.skillsPool.length],
      config.skillsPool[(index + 2) % config.skillsPool.length],
      config.skillsPool[(index + 4) % config.skillsPool.length],
      config.skillsPool[(index + 6) % config.skillsPool.length]
    ];
    const difficulty = config.difficultyPool[index % config.difficultyPool.length];
    const deadline = new Date(Date.now() + (index + 8) * 86400000).toISOString();
    const postedAt = new Date(Date.now() - (index % 6) * 86400000).toISOString();
    const minCgpa = 7.0 + (index % 3) * 0.3;
    const minYear = 1 + (index % 4);
    return {
      id: `${type}-${index + 1}`,
      type,
      title: `${title} ${index + 1}`.trim(),
      organization,
      location,
      deadline,
      requiredSkills,
      description: `A curated ${type.toLowerCase()} experience focused on practical learning, mentorship, and outcomes for ambitious students.`,
      eligibility: `Open to students with CGPA ${minCgpa.toFixed(1)}+ and year ${minYear}+.`,
      minCgpa,
      minYear,
      difficulty,
      category,
      postedAt,
      featured: index < 3
    };
  });
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "TBD" : date.toLocaleDateString("en", { month: "short", day: "numeric" });
}

/* ── Boot ── */
window.addEventListener("DOMContentLoaded", init);
