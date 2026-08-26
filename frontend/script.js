/* =========================================================
   CampusPulse AI
   Student Opportunity & Career Platform
   ========================================================= */

const STORAGE_KEYS = {
  users: "campusPulseUsers",
  currentUser: "campusPulseCurrentUser",
  theme: "campusPulseTheme"
};

const appState = {
  users: [],
  currentUser: null,
  opportunities: {},
  charts: {
    match: null,
    type: null
  },
  filters: {
    search: "",
    type: "all",
    difficulty: "all",
    category: "all"
  },
  selectedOpportunity: null
};

/* =========================================================
   INITIALIZATION
   ========================================================= */

function init() {
  appState.users = JSON.parse(
    localStorage.getItem(STORAGE_KEYS.users) || "[]"
  );

  appState.currentUser = JSON.parse(
    localStorage.getItem(STORAGE_KEYS.currentUser) || "null"
  );

  appState.opportunities = buildOpportunities();

  bindEvents();
  applyStoredTheme();

  const loading = document.getElementById("loading");

  setTimeout(() => {
    if (loading) {
      loading.classList.add("hidden");
    }
  }, 700);

  if (appState.currentUser) {
    renderDashboard();
  } else {
    showAuth();
  }
}

/* =========================================================
   EVENT BINDINGS
   ========================================================= */

function bindEvents() {
  const elements = {
    showLoginBtn: ["click", () => switchAuthMode("login")],
    showSignupBtn: ["click", () => switchAuthMode("signup")],
    loginForm: ["submit", handleLogin],
    signupForm: ["submit", handleSignup],

    themeToggle: ["click", toggleTheme],
    profileButton: ["click", openProfileModal],
    closeProfileModal: ["click", closeProfileModal],
    closeOpportunityModal: ["click", closeOpportunityModal],

    profileForm: ["submit", saveProfile],

    notificationButton: [
      "click",
      () =>
        showToast(
          "You have new opportunity recommendations and deadline updates."
        )
    ],

    searchInput: [
      "input",
      (event) => {
        appState.filters.search = event.target.value.trim().toLowerCase();
        renderAllLists();
      }
    ],

    typeFilter: [
      "change",
      (event) => {
        appState.filters.type = event.target.value;
        renderAllLists();
      }
    ],

    difficultyFilter: [
      "change",
      (event) => {
        appState.filters.difficulty = event.target.value;
        renderAllLists();
      }
    ],

    categoryFilter: [
      "change",
      (event) => {
        appState.filters.category = event.target.value;
        renderAllLists();
      }
    ],

    resumeUpload: ["change", handleResumeUpload],
    analyzeResumeBtn: ["click", analyzeResume],

    resumeText: ["input", analyzeResume],
    resumeSkills: ["input", analyzeResume],
    resumeProjects: ["input", analyzeResume],
    resumeCerts: ["input", analyzeResume],
    resumeEducation: ["input", analyzeResume]
  };

  Object.entries(elements).forEach(([id, [event, handler]]) => {
    const element = document.getElementById(id);

    if (element) {
      element.addEventListener(event, handler);
    }
  });

  document.addEventListener("click", handleCardActions);

  document.addEventListener("click", (event) => {
    if (event.target.classList.contains("modal")) {
      closeProfileModal();
      closeOpportunityModal();
    }
  });

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", (event) => {
      document
        .querySelectorAll(".nav-link")
        .forEach((item) => item.classList.remove("active"));

      event.currentTarget.classList.add("active");
    });
  });
}

/* =========================================================
   AUTHENTICATION
   ========================================================= */

function switchAuthMode(mode) {
  document
    .querySelectorAll(".auth-form")
    .forEach((form) => form.classList.remove("active"));

  document
    .querySelectorAll(".pill")
    .forEach((pill) => pill.classList.remove("active"));

  if (mode === "login") {
    document.getElementById("loginForm")?.classList.add("active");
    document.getElementById("showLoginBtn")?.classList.add("active");
  } else {
    document.getElementById("signupForm")?.classList.add("active");
    document.getElementById("showSignupBtn")?.classList.add("active");
  }
}

function handleLogin(event) {
  event.preventDefault();

  const email = document
    .getElementById("loginEmail")
    .value.trim()
    .toLowerCase();

  const password = document.getElementById("loginPassword").value;

  const user = appState.users.find(
    (entry) =>
      entry.email.toLowerCase() === email &&
      entry.password === password
  );

  if (!user) {
    showToast("Invalid email or password.");
    return;
  }

  appState.currentUser = user;

  localStorage.setItem(
    STORAGE_KEYS.currentUser,
    JSON.stringify(user)
  );

  renderDashboard();

  showToast(`Welcome back, ${user.name.split(" ")[0]}.`);
}

function handleSignup(event) {
  event.preventDefault();

  const name = document.getElementById("signupName").value.trim();
  const email = document
    .getElementById("signupEmail")
    .value.trim()
    .toLowerCase();

  const password = document.getElementById("signupPassword").value;

  if (!name || !email || !password) {
    showToast("Please complete all fields.");
    return;
  }

  if (password.length < 6) {
    showToast("Password must contain at least 6 characters.");
    return;
  }

  if (appState.users.some((user) => user.email.toLowerCase() === email)) {
    showToast("An account already exists with this email.");
    return;
  }

  const newUser = {
    id:
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : String(Date.now()),

    name,
    email,
    password,

    branch: "",
    year: 1,
    cgpa: 0,

    skills: [],
    interests: [],

    careerDomain: "",

    savedIds: [],

    resume: {
      text: "",
      skills: "",
      projects: "",
      certs: "",
      education: ""
    },

    theme: "light"
  };

  appState.users.push(newUser);
  appState.currentUser = newUser;

  localStorage.setItem(
    STORAGE_KEYS.users,
    JSON.stringify(appState.users)
  );

  localStorage.setItem(
    STORAGE_KEYS.currentUser,
    JSON.stringify(newUser)
  );

  renderDashboard();

  showToast("Account created successfully.");
}

function showAuth() {
  document.getElementById("authScreen")?.classList.remove("hidden");
  document.getElementById("appShell")?.classList.add("hidden");
}

/* =========================================================
   DASHBOARD
   ========================================================= */

function renderDashboard() {
  document.getElementById("authScreen")?.classList.add("hidden");
  document.getElementById("appShell")?.classList.remove("hidden");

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

  loadSavedResume();

  analyzeResume();
  renderCharts();
}

/* =========================================================
   PROFILE
   ========================================================= */

function populateProfileFields() {
  const user = appState.currentUser;

  if (!user) return;

  const fields = {
    profileName: user.name || "",
    profileBranch: user.branch || "",
    profileYear: user.year || "",
    profileCGPA: user.cgpa || "",
    profileSkills: (user.skills || []).join(", "),
    profileInterests: (user.interests || []).join(", "),
    profileDomain: user.careerDomain || ""
  };

  Object.entries(fields).forEach(([id, value]) => {
    const element = document.getElementById(id);

    if (element) {
      element.value = value;
    }
  });
}

function renderProfileSummary() {
  const user = appState.currentUser;

  if (!user) return;

  const firstName = user.name
    ? user.name.split(" ")[0]
    : "Student";

  const welcome = document.getElementById("welcomeTitle");
  const sidebarName = document.getElementById("sidebarName");
  const heroSubtitle = document.getElementById("heroSubtitle");

  if (welcome) {
    welcome.textContent = `Welcome back, ${firstName}`;
  }

  if (sidebarName) {
    sidebarName.textContent = user.name || "Student";
  }

  if (heroSubtitle) {
    heroSubtitle.textContent =
      user.careerDomain
        ? `Explore opportunities aligned with your interests, skills, and career goals in ${user.careerDomain}.`
        : "Complete your profile to receive more relevant opportunity recommendations.";
  }

  const completion = getProfileCompletion(user);

  const percentage = document.getElementById(
    "profileCompletionPercent"
  );

  const completionBar = document.getElementById(
    "profileCompletionBar"
  );

  const sidebarProgress = document.getElementById(
    "sidebarProgress"
  );

  const sidebarSummary = document.getElementById(
    "sidebarSummary"
  );

  if (percentage) {
    percentage.textContent = `${completion}%`;
  }

  if (completionBar) {
    completionBar.style.width = `${completion}%`;
  }

  if (sidebarProgress) {
    sidebarProgress.style.width = `${completion}%`;
  }

  if (sidebarSummary) {
    sidebarSummary.textContent =
      completion < 100
        ? "Complete your profile to improve opportunity matches."
        : "Your profile is complete and ready for personalized recommendations.";
  }
}

function saveProfile(event) {
  event.preventDefault();

  const user = appState.currentUser;

  if (!user) return;

  user.name =
    document.getElementById("profileName").value.trim();

  user.branch =
    document.getElementById("profileBranch").value.trim();

  user.year = Number(
    document.getElementById("profileYear").value || 1
  );

  user.cgpa = Number(
    document.getElementById("profileCGPA").value || 0
  );

  user.skills = parseList(
    document.getElementById("profileSkills").value
  );

  user.interests = parseList(
    document.getElementById("profileInterests").value
  );

  user.careerDomain =
    document.getElementById("profileDomain").value.trim();

  persistUser();

  closeProfileModal();

  renderDashboard();

  showToast("Profile updated successfully.");
}

/* =========================================================
   DASHBOARD STATISTICS
   ========================================================= */

function renderHeroSummary() {
  const recommendations = getRecommendedOpportunities();

  const saved =
    appState.currentUser?.savedIds?.length || 0;

  const deadlines = getAllOpportunities().filter(
    (opp) => new Date(opp.deadline) > new Date()
  ).length;

  const savedElement = document.getElementById("statSaved");
  const matchElement = document.getElementById("statMatches");
  const deadlineElement = document.getElementById("statDeadline");

  if (savedElement) {
    savedElement.textContent = saved;
  }

  if (matchElement) {
    matchElement.textContent =
      recommendations.length > 0
        ? `${recommendations[0].matchPercentage}%`
        : "0%";
  }

  if (deadlineElement) {
    deadlineElement.textContent = deadlines;
  }
}

function renderStats() {
  const all = getAllOpportunities();

  const recommendedElement =
    document.getElementById("recommendedCount");

  const activeElement =
    document.getElementById("activeCount");

  const eventsElement =
    document.getElementById("eventsCount");

  if (recommendedElement) {
    recommendedElement.textContent =
      getRecommendedOpportunities().length;
  }

  if (activeElement) {
    activeElement.textContent = all.length;
  }

  if (eventsElement) {
    eventsElement.textContent =
      appState.opportunities.events.length;
  }
}

/* =========================================================
   RECOMMENDATIONS
   ========================================================= */

function renderRecommended() {
  const list = document.getElementById("recommendedList");

  if (!list) return;

  const recommendations =
    getRecommendedOpportunities().slice(0, 4);

  list.innerHTML = recommendations.length
    ? recommendations
        .map((opp) => renderOpportunityCard(opp, true))
        .join("")
    : emptyState("Complete your profile to receive recommendations.");
}

/* =========================================================
   OPPORTUNITY LISTS
   ========================================================= */

function renderAllLists() {
  renderTypeList(
    "internship",
    document.getElementById("internshipList")
  );

  renderTypeList(
    "hackathon",
    document.getElementById("hackathonList")
  );

  renderTypeList(
    "scholarship",
    document.getElementById("scholarshipList")
  );

  renderTypeList(
    "workshop",
    document.getElementById("workshopList")
  );

  renderTypeList(
    "certification",
    document.getElementById("certificationList")
  );

  renderTypeList(
    "event",
    document.getElementById("eventList")
  );

  renderRecent();
  renderEvents();
  renderEligibilityPanel();
}

function renderTypeList(type, container) {
  if (!container) return;

  const opportunities = getFilteredOpportunities(type);

  container.innerHTML = opportunities.length
    ? opportunities
        .slice(0, 6)
        .map((opp) => renderOpportunityCard(opp, false))
        .join("")
    : emptyState("No opportunities found.");
}

/* =========================================================
   SAVED OPPORTUNITIES
   ========================================================= */

function renderSaved() {
  const savedList = document.getElementById("savedList");

  if (!savedList) return;

  const savedIds =
    appState.currentUser?.savedIds || [];

  const savedOps = getAllOpportunities().filter(
    (opp) => savedIds.includes(opp.id)
  );

  savedList.innerHTML = savedOps.length
    ? savedOps.map(renderSavedRow).join("")
    : emptyState("You have not saved any opportunities yet.");
}

function renderSavedRow(opp) {
  return `
    <div class="stack-item">
      <div>
        <strong>${escapeHTML(opp.title)}</strong>
        <p class="muted">
          ${escapeHTML(opp.organization)} •
          ${escapeHTML(opp.location)}
        </p>
      </div>

      <button
        class="btn secondary"
        data-action="view"
        data-id="${opp.id}"
      >
        View
      </button>
    </div>
  `;
}

/* =========================================================
   RECENT OPPORTUNITIES
   ========================================================= */

function renderRecent() {
  const recentList =
    document.getElementById("recentList");

  if (!recentList) return;

  const recent = getAllOpportunities()
    .slice()
    .sort(
      (a, b) =>
        new Date(b.postedAt) -
        new Date(a.postedAt)
    )
    .slice(0, 5);

  recentList.innerHTML = recent
    .map(
      (opp) => `
        <div class="stack-item">
          <div>
            <strong>${escapeHTML(opp.title)}</strong>
            <p class="muted">
              ${escapeHTML(opp.organization)}
            </p>
          </div>

          <span class="pill-chip">
            ${formatDate(opp.deadline)}
          </span>
        </div>
      `
    )
    .join("");
}

/* =========================================================
   EVENTS
   ========================================================= */

function renderEvents() {
  const events =
    appState.opportunities.events || [];

  const eventCards =
    document.getElementById("eventCards");

  const eventList =
    document.getElementById("eventList");

  if (eventCards) {
    eventCards.innerHTML = events
      .slice(0, 6)
      .map((event) =>
        renderOpportunityCard(event, false)
      )
      .join("");
  }

  if (eventList) {
    eventList.innerHTML = events
      .slice(0, 4)
      .map((event) =>
        renderOpportunityCard(event, false)
      )
      .join("");
  }
}

/* =========================================================
   NOTIFICATIONS
   ========================================================= */

function renderNotifications() {
  const notificationList =
    document.getElementById("notificationList");

  if (!notificationList) return;

  const recommendations =
    getRecommendedOpportunities().length;

  const notifications = [
    {
      title: "Profile improvement",
      text:
        "Complete your profile to receive more accurate recommendations.",
      time: "Now"
    },
    {
      title: "New opportunities",
      text:
        `${recommendations} opportunities currently match your profile.`,
      time: "Today"
    },
    {
      title: "Upcoming deadlines",
      text:
        "Review your saved opportunities and check their application deadlines.",
      time: "Today"
    }
  ];

  notificationList.innerHTML = notifications
    .map(
      (item) => `
        <div class="stack-item">
          <div>
            <strong>${item.title}</strong>
            <p class="muted">${item.text}</p>
          </div>

          <span class="pill-chip">${item.time}</span>
        </div>
      `
    )
    .join("");
}

/* =========================================================
   ELIGIBILITY
   ========================================================= */

function renderEligibilityPanel() {
  const panel =
    document.getElementById("eligibilityPanel");

  if (!panel) return;

  const opportunities =
    getRecommendedOpportunities().slice(0, 5);

  panel.innerHTML = opportunities
    .map((opp) => {
      const eligibility =
        getEligibilityStatus(opp);

      const missing =
        getMissingSkills(opp);

      return `
        <div class="stack-item">
          <div>
            <strong>${escapeHTML(opp.title)}</strong>

            <p class="muted">
              ${
                eligibility === "Eligible"
                  ? "Eligible"
                  : "Needs review"
              }

              ${
                missing.length
                  ? ` • Missing: ${escapeHTML(
                      missing.slice(0, 2).join(", ")
                    )}`
                  : ""
              }
            </p>
          </div>

          <span class="pill-chip">
            ${escapeHTML(opp.difficulty)}
          </span>
        </div>
      `;
    })
    .join("");
}

/* =========================================================
   OPPORTUNITY CARD
   ========================================================= */

function renderOpportunityCard(opp, featured) {
  const match = computeMatch(opp);
  const eligible = getEligibilityStatus(opp);
  const missing = getMissingSkills(opp);

  const saved =
    appState.currentUser?.savedIds?.includes(opp.id);

  const typeLabel = {
    internship: "Internship",
    hackathon: "Hackathon",
    scholarship: "Scholarship",
    workshop: "Workshop",
    certification: "Certification",
    event: "Campus Event"
  };

  return `
    <article class="opportunity-card ${
      featured ? "featured" : ""
    }">

      <div class="card-top">
        <div class="pill-row">
          <span class="pill-chip">
            ${escapeHTML(opp.category)}
          </span>

          <span class="pill-chip">
            ${typeLabel[opp.type] || opp.type}
          </span>
        </div>

        <button
          class="icon-btn save-btn ${
            saved ? "active" : ""
          }"
          data-action="save"
          data-id="${opp.id}"
          aria-label="Save opportunity"
        >
          ${saved ? "★" : "☆"}
        </button>
      </div>

      <div>
        <h4>${escapeHTML(opp.title)}</h4>

        <p class="muted">
          ${escapeHTML(opp.organization)}
          •
          ${escapeHTML(opp.location)}
        </p>
      </div>

      <div class="pill-row">
        <span class="match-badge">
          ${match}% match
        </span>

        <span class="pill-chip">
          ${
            eligible === "Eligible"
              ? "Eligible"
              : "Needs review"
          }
        </span>
      </div>

      <p class="muted">
        ${escapeHTML(opp.description)}
      </p>

      <div class="skill-row">
        ${opp.requiredSkills
          .slice(0, 4)
          .map(
            (skill) =>
              `<span class="skill-chip">${escapeHTML(
                skill
              )}</span>`
          )
          .join("")}
      </div>

      <div class="pill-row">
        <span class="pill-chip">
          Deadline: ${formatDate(opp.deadline)}
        </span>

        <span class="pill-chip">
          ${escapeHTML(opp.difficulty)}
        </span>
      </div>

      <div class="card-actions">

        <button
          class="btn secondary"
          data-action="view"
          data-id="${opp.id}"
        >
          View Details
        </button>

        <button
          class="btn primary"
          data-action="apply"
          data-id="${opp.id}"
        >
          Apply
        </button>

      </div>
    </article>
  `;
}

/* =========================================================
   CARD ACTIONS
   ========================================================= */

function handleCardActions(event) {
  const target =
    event.target.closest("button[data-action]");

  if (!target) return;

  const action = target.dataset.action;
  const id = target.dataset.id;

  if (action === "save") {
    toggleSave(id);
  }

  if (action === "view") {
    openOpportunityModal(id);
  }

  if (action === "apply") {
    const opportunity =
      getAllOpportunities().find(
        (entry) => entry.id === id
      );

    if (!opportunity) return;

    showToast(
      `Application started for ${opportunity.title}.`
    );
  }
}

/* =========================================================
   SAVE
   ========================================================= */

function toggleSave(id) {
  if (!appState.currentUser) return;

  const savedIds = new Set(
    appState.currentUser.savedIds || []
  );

  if (savedIds.has(id)) {
    savedIds.delete(id);
    showToast("Opportunity removed from saved list.");
  } else {
    savedIds.add(id);
    showToast("Opportunity saved successfully.");
  }

  appState.currentUser.savedIds =
    Array.from(savedIds);

  persistUser();

  renderSaved();
  renderRecommended();
  renderAllLists();
  renderHeroSummary();
}

/* =========================================================
   OPPORTUNITY MODAL
   ========================================================= */

function openOpportunityModal(id) {
  const opp =
    getAllOpportunities().find(
      (entry) => entry.id === id
    );

  if (!opp) return;

  appState.selectedOpportunity = opp;

  const title =
    document.getElementById("modalTitle");

  const content =
    document.getElementById("modalContent");

  if (title) {
    title.textContent = opp.title;
  }

  const match = computeMatch(opp);
  const eligibility =
    getEligibilityStatus(opp);

  const missing =
    getMissingSkills(opp);

  if (content) {
    content.innerHTML = `
      <div class="pill-row">

        <span class="pill-chip">
          ${escapeHTML(opp.type)}
        </span>

        <span class="pill-chip">
          ${escapeHTML(opp.organization)}
        </span>

        <span class="pill-chip">
          ${escapeHTML(opp.location)}
        </span>

        <span class="pill-chip">
          Deadline: ${formatDate(opp.deadline)}
        </span>

        <span class="match-badge">
          ${match}% match
        </span>

      </div>

      <p>
        ${escapeHTML(opp.description)}
      </p>

      <h4>Why this opportunity matches</h4>

      <p>
        ${
          eligibility === "Eligible"
            ? "You currently meet the basic eligibility criteria."
            : "Some eligibility requirements may need to be reviewed."
        }
      </p>

      <h4>Required skills</h4>

      <div class="skill-row">
        ${opp.requiredSkills
          .map(
            (skill) =>
              `<span class="skill-chip">${escapeHTML(
                skill
              )}</span>`
          )
          .join("")}
      </div>

      ${
        missing.length
          ? `
            <h4>Skills to develop</h4>
            <p>${escapeHTML(
              missing.join(", ")
            )}</p>
          `
          : ""
      }

      <h4>Eligibility</h4>

      <p>
        ${escapeHTML(opp.eligibility)}
      </p>

      <div class="card-actions">
        <button
          class="btn primary"
          data-action="apply"
          data-id="${opp.id}"
        >
          Start Application
        </button>
      </div>
    `;
  }

  document
    .getElementById("opportunityModal")
    ?.classList.remove("hidden");
}

function closeOpportunityModal() {
  document
    .getElementById("opportunityModal")
    ?.classList.add("hidden");
}

/* =========================================================
   PROFILE MODAL
   ========================================================= */

function openProfileModal() {
  populateProfileFields();

  document
    .getElementById("profileModal")
    ?.classList.remove("hidden");
}

function closeProfileModal() {
  document
    .getElementById("profileModal")
    ?.classList.add("hidden");
}

/* =========================================================
   RESUME
   ========================================================= */

function loadSavedResume() {
  const resume =
    appState.currentUser?.resume;

  if (!resume) return;

  const fields = {
    resumeText: resume.text || "",
    resumeSkills: resume.skills || "",
    resumeProjects: resume.projects || "",
    resumeCerts: resume.certs || "",
    resumeEducation: resume.education || ""
  };

  Object.entries(fields).forEach(([id, value]) => {
    const element = document.getElementById(id);

    if (element) {
      element.value = value;
    }
  });
}

function handleResumeUpload(event) {
  const file = event.target.files[0];

  if (!file) return;

  if (
    file.type === "text/plain" ||
    file.name.endsWith(".txt") ||
    file.name.endsWith(".md")
  ) {
    const reader = new FileReader();

    reader.onload = function () {
      const resumeText =
        String(reader.result || "");

      const field =
        document.getElementById("resumeText");

      if (field) {
        field.value = resumeText;
      }

      analyzeResume();
    };

    reader.readAsText(file);
  } else {
    showToast(
      "PDF text extraction will be handled by the backend."
    );
  }
}

function analyzeResume() {
  if (!appState.currentUser) return;

  const text =
    document
      .getElementById("resumeText")
      ?.value
      .toLowerCase() || "";

  const skills =
    document
      .getElementById("resumeSkills")
      ?.value
      .toLowerCase() || "";

  const projects =
    document
      .getElementById("resumeProjects")
      ?.value
      .toLowerCase() || "";

  const certs =
    document
      .getElementById("resumeCerts")
      ?.value
      .toLowerCase() || "";

  const education =
    document
      .getElementById("resumeEducation")
      ?.value
      .toLowerCase() || "";

  const keywords = [
    "python",
    "javascript",
    "react",
    "sql",
    "java",
    "ai",
    "machine learning",
    "data",
    "cloud",
    "ui",
    "ux",
    "research",
    "leadership",
    "communication"
  ];

  const keywordHits = keywords.filter(
    (keyword) =>
      text.includes(keyword) ||
      skills.includes(keyword)
  );

  const educationScore = education ? 18 : 0;

  const skillsScore = skills
    ? Math.min(
        26,
        parseList(skills).length * 5
      )
    : 0;

  const projectScore = projects
    ? Math.min(
        22,
        Math.max(
          8,
          parseList(projects).length * 6
        )
      )
    : 0;

  const certScore = certs
    ? Math.min(
        18,
        parseList(certs).length * 6
      )
    : 0;

  const keywordScore = Math.min(
    16,
    keywordHits.length * 2
  );

  const score = Math.min(
    100,
    educationScore +
      skillsScore +
      projectScore +
      certScore +
      keywordScore
  );

  const scoreElement =
    document.getElementById("resumeScore");

  if (scoreElement) {
    scoreElement.textContent = score;

    scoreElement.style.background = `
      conic-gradient(
        var(--primary) ${score * 3.6}deg,
        var(--border) ${score * 3.6}deg
      )
    `;
  }

  const suggestions = [];

  if (score < 60) {
    suggestions.push(
      "Add more measurable projects and relevant skills."
    );
  }

  if (!skills) {
    suggestions.push(
      "Add your strongest technical and soft skills."
    );
  }

  if (!projects) {
    suggestions.push(
      "Add projects with clear outcomes and technologies used."
    );
  }

  if (!certs) {
    suggestions.push(
      "Add relevant certifications or completed courses."
    );
  }

  if (!education) {
    suggestions.push(
      "Add your current education and specialization."
    );
  }

  if (score >= 70) {
    suggestions.push(
      "Your resume has a strong foundation. Focus on measurable achievements."
    );
  }

  const suggestionsBox =
    document.getElementById("resumeSuggestions");

  if (suggestionsBox) {
    suggestionsBox.innerHTML = suggestions
      .map(
        (item) =>
          `<div class="suggestion-item">${item}</div>`
      )
      .join("");
  }

  appState.currentUser.resume = {
    text,
    skills,
    projects,
    certs,
    education
  };

  persistUser();
}

/* =========================================================
   MATCHING ENGINE
   ========================================================= */

function computeMatch(opp) {
  const profileSkills =
    (appState.currentUser?.skills || []).map(
      (skill) => skill.toLowerCase()
    );

  const requiredSkills =
    (opp.requiredSkills || []).map(
      (skill) => skill.toLowerCase()
    );

  if (!requiredSkills.length) {
    return 50;
  }

  const matched =
    requiredSkills.filter((skill) =>
      profileSkills.some(
        (profileSkill) =>
          profileSkill === skill ||
          profileSkill.includes(skill) ||
          skill.includes(profileSkill)
      )
    ).length;

  let score = Math.round(
    (matched / requiredSkills.length) * 80
  );

  const domain =
    appState.currentUser?.careerDomain?.toLowerCase() ||
    "";

  if (
    domain &&
    opp.category.toLowerCase().includes(domain)
  ) {
    score += 10;
  }

  const cgpa =
    Number(appState.currentUser?.cgpa) || 0;

  if (cgpa >= opp.minCgpa) {
    score += 10;
  }

  return Math.min(98, Math.max(10, score));
}

function getRecommendedOpportunities() {
  return getAllOpportunities()
    .map((opp) => ({
      ...opp,
      matchPercentage: computeMatch(opp)
    }))
    .sort(
      (a, b) =>
        b.matchPercentage -
        a.matchPercentage
    )
    .slice(0, 8);
}

/* =========================================================
   FILTERING
   ========================================================= */

function getFilteredOpportunities(type) {
  let items =
    type === "all"
      ? getAllOpportunities()
      : getAllOpportunities().filter(
          (opp) => opp.type === type
        );

  const {
    search,
    difficulty,
    category
  } = appState.filters;

  if (search) {
    items = items.filter((opp) => {
      const searchable = [
        opp.title,
        opp.organization,
        opp.description,
        opp.category,
        ...opp.requiredSkills
      ]
        .join(" ")
        .toLowerCase();

      return searchable.includes(search);
    });
  }

  if (difficulty !== "all") {
    items = items.filter(
      (opp) => opp.difficulty === difficulty
    );
  }

  if (category !== "all") {
    items = items.filter(
      (opp) => opp.category === category
    );
  }

  return items;
}

/* =========================================================
   ELIGIBILITY
   ========================================================= */

function getMissingSkills(opp) {
  const userSkills =
    (appState.currentUser?.skills || []).map(
      (skill) => skill.toLowerCase()
    );

  return (opp.requiredSkills || []).filter(
    (skill) =>
      !userSkills.some(
        (userSkill) =>
          userSkill === skill.toLowerCase() ||
          userSkill.includes(skill.toLowerCase())
      )
  );
}

function getEligibilityStatus(opp) {
  const cgpa =
    Number(appState.currentUser?.cgpa) || 0;

  const year =
    Number(appState.currentUser?.year) || 1;

  if (
    cgpa >= opp.minCgpa &&
    year >= opp.minYear
  ) {
    return "Eligible";
  }

  return "Needs review";
}

/* =========================================================
   DATA
   ========================================================= */

function getAllOpportunities() {
  return [
    ...appState.opportunities.internships,
    ...appState.opportunities.hackathons,
    ...appState.opportunities.scholarships,
    ...appState.opportunities.workshops,
    ...appState.opportunities.certifications,
    ...appState.opportunities.events
  ];
}

function buildOpportunities() {
  return {
    internships: buildGeneratedOpportunities(
      "internship",
      30,
      {
        categories: [
          "Engineering",
          "Product",
          "Data",
          "Design",
          "Research"
        ],

        organizations: [
          "Google",
          "Microsoft",
          "Infosys",
          "Adobe",
          "NVIDIA",
          "Flipkart",
          "LinkedIn",
          "IBM",
          "Deloitte",
          "Amazon"
        ],

        locations: [
          "Bengaluru",
          "Hyderabad",
          "Remote",
          "Mumbai",
          "Pune",
          "Delhi",
          "Chennai"
        ],

        titles: [
          "Software Engineering Intern",
          "Product Analyst Intern",
          "Data Science Intern",
          "UX Research Intern",
          "Cloud Engineering Intern",
          "AI Engineering Intern",
          "Frontend Developer Intern",
          "Security Analyst Intern",
          "Mobile Engineering Intern",
          "Business Analyst Intern"
        ],

        skillsPool: [
          "JavaScript",
          "Python",
          "React",
          "SQL",
          "UI/UX",
          "Machine Learning",
          "Cloud",
          "Data Analysis",
          "Node.js",
          "Figma"
        ],

        difficultyPool: [
          "Beginner",
          "Intermediate",
          "Advanced"
        ]
      }
    ),

    hackathons: buildGeneratedOpportunities(
      "hackathon",
      20,
      {
        categories: [
          "Product",
          "Engineering",
          "Data",
          "Business"
        ],

        organizations: [
          "HackOn",
          "CampusLabs",
          "CodeSprint",
          "BuildHub",
          "DevNation",
          "Open Innovation"
        ],

        locations: [
          "Hybrid",
          "Bengaluru",
          "Delhi",
          "Remote",
          "Mumbai"
        ],

        titles: [
          "AI Buildathon",
          "Climate Tech Sprint",
          "Fintech Hackathon",
          "Health Innovation Challenge",
          "Campus App Challenge",
          "Open Source Weekend",
          "Deep Tech Sprint",
          "Startup Pitch Challenge",
          "Smart City Hackathon",
          "Developer Challenge"
        ],

        skillsPool: [
          "React",
          "Python",
          "AI",
          "Figma",
          "SQL",
          "Cloud",
          "Testing",
          "UI/UX",
          "Data",
          "Product"
        ],

        difficultyPool: [
          "Intermediate",
          "Advanced"
        ]
      }
    ),

    scholarships: buildGeneratedOpportunities(
      "scholarship",
      20,
      {
        categories: [
          "Research",
          "Wellness",
          "Business",
          "Engineering"
        ],

        organizations: [
          "Student Excellence Fund",
          "Global Scholars",
          "Innovation Fund",
          "Merit Circle",
          "Future Leaders Fund"
        ],

        locations: [
          "Global",
          "India",
          "Remote",
          "Bengaluru"
        ],

        titles: [
          "Technology Scholarship",
          "Leadership Excellence Grant",
          "STEM Scholarship",
          "Community Impact Fellowship",
          "Merit Award",
          "Social Innovation Scholarship",
          "Research Excellence Grant",
          "Accessibility Fellowship",
          "Design Leadership Scholarship",
          "Entrepreneurship Grant"
        ],

        skillsPool: [
          "Communication",
          "Leadership",
          "Research",
          "Community",
          "Presentation",
          "Analytics",
          "Innovation"
        ],

        difficultyPool: [
          "Beginner",
          "Intermediate"
        ]
      }
    ),

    workshops: buildGeneratedOpportunities(
      "workshop",
      20,
      {
        categories: [
          "Design",
          "Engineering",
          "Business",
          "Wellness"
        ],

        organizations: [
          "DesignLab",
          "Founders Circle",
          "SkillForge",
          "Campus Connect",
          "LearnLoop"
        ],

        locations: [
          "Online",
          "Bengaluru",
          "Pune",
          "Delhi",
          "Mumbai"
        ],

        titles: [
          "AI Productivity Workshop",
          "Product Design Sprint",
          "Resume Workshop",
          "Cloud Computing Bootcamp",
          "Data Visualization Masterclass",
          "Career Development Workshop",
          "Leadership Workshop",
          "UX Research Essentials",
          "Interview Preparation",
          "Community Building Forum"
        ],

        skillsPool: [
          "Communication",
          "Presentation",
          "Design",
          "AI",
          "Analytics",
          "Leadership",
          "Research"
        ],

        difficultyPool: [
          "Beginner",
          "Intermediate"
        ]
      }
    ),

    certifications: buildGeneratedOpportunities(
      "certification",
      20,
      {
        categories: [
          "Engineering",
          "Data",
          "Business",
          "Design"
        ],

        organizations: [
          "Coursera",
          "Google",
          "Microsoft",
          "AWS",
          "IBM",
          "LinkedIn Learning"
        ],

        locations: [
          "Online",
          "Hybrid"
        ],

        titles: [
          "Data Analytics Certificate",
          "Cloud AI Certificate",
          "Cloud Practitioner Certificate",
          "UX Design Certificate",
          "Product Management Certificate",
          "Python Data Science Certificate",
          "Prompt Engineering Certificate",
          "Machine Learning Certificate",
          "UI Design Certificate",
          "Project Management Certificate"
        ],

        skillsPool: [
          "Analytics",
          "Cloud",
          "AI",
          "Design",
          "Product",
          "Python",
          "SQL",
          "Project Management"
        ],

        difficultyPool: [
          "Beginner",
          "Intermediate"
        ]
      }
    ),

    events: buildGeneratedOpportunities(
      "event",
      20,
      {
        categories: [
          "Engineering",
          "Research",
          "Business",
          "Wellness"
        ],

        organizations: [
          "CampusTech",
          "Alumni Network",
          "Innovation Hub",
          "Student Affairs",
          "Startup Club"
        ],

        locations: [
          "Main Campus",
          "Library Hall",
          "Innovation Center",
          "Online"
        ],

        titles: [
          "AI & Society Panel",
          "Founder Meetup",
          "Open Source Day",
          "Resume Clinic",
          "Networking Session",
          "Career Fair",
          "Design Systems Session",
          "Data Science Meetup",
          "Student Wellness Session",
          "Startup Launch Lab"
        ],

        skillsPool: [
          "Networking",
          "Communication",
          "Product",
          "AI",
          "Leadership",
          "Research",
          "Design"
        ],

        difficultyPool: [
          "Beginner",
          "Intermediate"
        ]
      }
    )
  };
}

/* =========================================================
   OPPORTUNITY GENERATOR
   ========================================================= */

function buildGeneratedOpportunities(
  type,
  count,
  config
) {
  return Array.from(
    { length: count },
    (_, index) => {
      const title =
        config.titles[
          index % config.titles.length
        ];

      const organization =
        config.organizations[
          index % config.organizations.length
        ];

      const location =
        config.locations[
          index % config.locations.length
        ];

      const category =
        config.categories[
          index % config.categories.length
        ];

      const requiredSkills = [
        config.skillsPool[
          index % config.skillsPool.length
        ],

        config.skillsPool[
          (index + 2) %
            config.skillsPool.length
        ],

        config.skillsPool[
          (index + 4) %
            config.skillsPool.length
        ]
      ];

      const difficulty =
        config.difficultyPool[
          index % config.difficultyPool.length
        ];

      const deadline = new Date(
        Date.now() +
          (index + 8) *
            24 *
            60 *
            60 *
            1000
      ).toISOString();

      const postedAt = new Date(
        Date.now() -
          (index % 6) *
            24 *
            60 *
            60 *
            1000
      ).toISOString();

      const minCgpa =
        7 + (index % 3) * 0.3;

      const minYear =
        1 + (index % 4);

      return {
        id: `${type}-${index + 1}`,

        type,

        title: `${title} ${index + 1}`,

        organization,

        location,

        deadline,

        postedAt,

        requiredSkills,

        category,

        difficulty,

        minCgpa,

        minYear,

        featured: index < 3,

        description:
          `A student opportunity focused on practical learning, professional development, networking, and career growth.`,

        eligibility:
          `Open to students with CGPA ${minCgpa.toFixed(
            1
          )}+ and year ${minYear}+.`
      };
    }
  );
}

/* =========================================================
   CHARTS
   ========================================================= */

function renderCharts() {
  if (
    typeof Chart === "undefined" ||
    !document.getElementById("matchChart") ||
    !document.getElementById("typeChart")
  ) {
    return;
  }

  if (appState.charts.match) {
    appState.charts.match.destroy();
  }

  if (appState.charts.type) {
    appState.charts.type.destroy();
  }

  const recommended =
    getRecommendedOpportunities();

  const matchLabels = recommended
    .slice(0, 6)
    .map((opp) =>
      opp.title.length > 18
        ? `${opp.title.substring(0, 18)}...`
        : opp.title
    );

  const matchData = recommended
    .slice(0, 6)
    .map(
      (opp) => opp.matchPercentage
    );

  const matchCtx =
    document
      .getElementById("matchChart")
      .getContext("2d");

  appState.charts.match = new Chart(
    matchCtx,
    {
      type: "bar",

      data: {
        labels: matchLabels,

        datasets: [
          {
            label: "Match %",
            data: matchData,

            backgroundColor:
              "rgba(37, 99, 235, 0.75)",

            borderColor:
              "rgba(37, 99, 235, 1)",

            borderWidth: 1,

            borderRadius: 8
          }
        ]
      },

      options: {
        responsive: true,

        scales: {
          y: {
            beginAtZero: true,
            max: 100
          }
        }
      }
    }
  );

  const counts = [
    appState.opportunities.internships.length,
    appState.opportunities.hackathons.length,
    appState.opportunities.scholarships.length,
    appState.opportunities.workshops.length,
    appState.opportunities.certifications.length,
    appState.opportunities.events.length
  ];

  const typeCtx =
    document
      .getElementById("typeChart")
      .getContext("2d");

  appState.charts.type = new Chart(
    typeCtx,
    {
      type: "doughnut",

      data: {
        labels: [
          "Internships",
          "Hackathons",
          "Scholarships",
          "Workshops",
          "Certifications",
          "Events"
        ],

        datasets: [
          {
            data: counts,

            backgroundColor: [
              "#2563eb",
              "#7c3aed",
              "#0891b2",
              "#059669",
              "#d97706",
              "#64748b"
            ],

            borderWidth: 2
          }
        ]
      },

      options: {
        responsive: true,

        plugins: {
          legend: {
            position: "bottom"
          }
        }
      }
    }
  );
}

/* =========================================================
   THEME
   ========================================================= */

function toggleTheme() {
  const current =
    document.documentElement.dataset.theme ||
    "light";

  const next =
    current === "light"
      ? "dark"
      : "light";

  document.documentElement.dataset.theme =
    next;

  document.body.dataset.theme =
    next;

  localStorage.setItem(
    STORAGE_KEYS.theme,
    next
  );

  if (appState.currentUser) {
    appState.currentUser.theme = next;
    persistUser();
  }

  const button =
    document.getElementById("themeToggle");

  if (button) {
    button.textContent =
      next === "light"
        ? "☾"
        : "☀";
  }

  renderCharts();
}

function applyStoredTheme() {
  const theme =
    localStorage.getItem(
      STORAGE_KEYS.theme
    ) ||
    appState.currentUser?.theme ||
    "light";

  document.documentElement.dataset.theme =
    theme;

  document.body.dataset.theme =
    theme;

  const button =
    document.getElementById("themeToggle");

  if (button) {
    button.textContent =
      theme === "light"
        ? "☾"
        : "☀";
  }
}

/* =========================================================
   STORAGE
   ========================================================= */

function persistUser() {
  if (!appState.currentUser) return;

  const index =
    appState.users.findIndex(
      (user) =>
        user.id ===
        appState.currentUser.id
    );

  if (index >= 0) {
    appState.users[index] =
      appState.currentUser;
  }

  localStorage.setItem(
    STORAGE_KEYS.users,
    JSON.stringify(appState.users)
  );

  localStorage.setItem(
    STORAGE_KEYS.currentUser,
    JSON.stringify(
      appState.currentUser
    )
  );
}

/* =========================================================
   PROFILE COMPLETION
   ========================================================= */

function getProfileCompletion(user) {
  const fields = [
    user.name,
    user.branch,
    user.year,
    user.cgpa,
    user.skills?.length,
    user.interests?.length,
    user.careerDomain
  ];

  const filled =
    fields.filter(Boolean).length;

  return Math.round(
    (filled / fields.length) * 100
  );
}

/* =========================================================
   UTILITIES
   ========================================================= */

function parseList(value) {
  return String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function formatDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "TBD";
  }

  return date.toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric"
    }
  );
}

function emptyState(message) {
  return `
    <div class="stack-item">
      <p class="muted">
        ${escapeHTML(message)}
      </p>
    </div>
  `;
}

function escapeHTML(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/* =========================================================
   TOAST
   ========================================================= */

function showToast(message) {
  const container =
    document.getElementById(
      "toastContainer"
    );

  if (!container) return;

  const toast =
    document.createElement("div");

  toast.className = "toast";
  toast.textContent = message;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform =
      "translateY(8px)";

    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 2500);
}

/* =========================================================
   BOOT
   ========================================================= */

window.addEventListener(
  "DOMContentLoaded",
  init
);