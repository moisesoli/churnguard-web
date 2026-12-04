const STORAGE_KEYS = {
  CUSTOMERS: "churnguard_customers_v1",
  LOGS: "churnguard_logs_v1",
  USERS: "churnguard_users_v1",
  SESSION: "churnguard_session_v1"
};

const INITIAL_USERS = [
  {
    id: 1,
    name: "Moisés Oliveira",
    email: "moises.oliveira@churnguard.com",
    password: "1234",
    role: "Manager",
    active: true,
    last_login: "2026-11-03 14:05"
  },
  {
    id: 2,
    name: "CHUA Administrator",
    email: "admin@churnguard.com",
    password: "admin123",
    role: "Admin",
    active: true,
    last_login: "2026-11-03 09:30"
  }
];

const INITIAL_CUSTOMERS = [
  {
    id: 1,
    company_name: "TechSolutions Lda",
    plan: "Enterprise",
    usage_time_min: 38,
    error_tickets: 5,
    csat_score: 1,
    contract_value: 4800,
    retention_status: "Pending"
  },
  {
    id: 2,
    company_name: "Global Logistics S.A.",
    plan: "Pro",
    usage_time_min: 52,
    error_tickets: 3,
    csat_score: 2,
    contract_value: 3200,
    retention_status: "Pending"
  },
  {
    id: 3,
    company_name: "Inovação Digital",
    plan: "Pro",
    usage_time_min: 94,
    error_tickets: 1,
    csat_score: 4,
    contract_value: 2900,
    retention_status: "Stable"
  },
  {
    id: 4,
    company_name: "Retail Market Norte",
    plan: "Basic",
    usage_time_min: 60,
    error_tickets: 2,
    csat_score: 3,
    contract_value: 1650,
    retention_status: "Monitoring"
  },
  {
    id: 5,
    company_name: "FinSecure Consulting",
    plan: "Enterprise",
    usage_time_min: 110,
    error_tickets: 0,
    csat_score: 5,
    contract_value: 4200,
    retention_status: "Stable"
  },
  {
    id: 6,
    company_name: "EduPlatform Porto",
    plan: "Basic",
    usage_time_min: 45,
    error_tickets: 4,
    csat_score: 2,
    contract_value: 1700,
    retention_status: "Pending"
  }
];

let selectedCustomer = null;
let analysisStartMs = null;
let timerInterval = null;

function calculateChurnDiagnostic(customer) {
  let score = 0;
  const riskFactors = [];

  const usageTime = Number(customer.usage_time_min) || 0;
  const tickets = Number(customer.error_tickets) || 0;
  const csat = Number(customer.csat_score) || 3;

  if (usageTime < 60) {
    score += 25;
    riskFactors.push(`Low platform engagement over the last month (${usageTime} min).`);
  } else if (usageTime < 80) {
    score += 10;
    riskFactors.push(`Moderate/below-target platform usage (${usageTime} min).`);
  }

  if (tickets >= 4) {
    score += 35;
    riskFactors.push(`High number of reported technical failures (${tickets} tickets).`);
  } else if (tickets >= 2) {
    score += 18;
    riskFactors.push(`Recurring technical support tickets (${tickets} tickets).`);
  }

  if (csat <= 2) {
    score += 28.5;
    riskFactors.push(`Critical dissatisfaction level recorded in CSAT (${csat}/5).`);
  } else if (csat === 3) {
    score += 12;
    riskFactors.push(`Neutral customer satisfaction rating (${csat}/5).`);
  }

  const churn_score = Math.min(100, Number(score.toFixed(1)));

  let risk_level = "Low";
  if (churn_score >= 70) {
    risk_level = "Critical";
  } else if (churn_score >= 45) {
    risk_level = "Medium";
  }

  let recommended_action = "Monthly Preventive Follow-up";
  if (tickets >= 3 || churn_score >= 75) {
    recommended_action = "Schedule Immediate Support Call";
  } else if (usageTime < 60) {
    recommended_action = "Offer Training / Onboarding Session";
  } else if (churn_score >= 45) {
    recommended_action = "Apply Retention Discount / Offer";
  }

  if (riskFactors.length === 0) {
    riskFactors.push("No critical churn indicators detected in current metrics.");
  }

  return { churn_score, risk_level, riskFactors, recommended_action };
}

function getUsers() {
  const raw = localStorage.getItem(STORAGE_KEYS.USERS);
  if (!raw) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
    return [...INITIAL_USERS];
  }
  return JSON.parse(raw);
}

function authenticateUser(email, password) {
  const users = getUsers();
  const user = users.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password && u.active
  );
  if (!user) return null;

  const now = new Date().toLocaleString("en-GB");
  const updatedUsers = users.map((u) =>
    u.id === user.id ? { ...u, last_login: now } : u
  );
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updatedUsers));

  const session = { id: user.id, name: user.name, email: user.email, role: user.role };
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
  return session;
}

function getCurrentSession() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSION) || "null");
}

function signOutUser() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
}

function getCustomers() {
  const raw = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
  if (!raw) {
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(INITIAL_CUSTOMERS));
    return [...INITIAL_CUSTOMERS];
  }
  return JSON.parse(raw);
}

function getLogs() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.LOGS) || "[]");
}

function recordDecisionLog(entry) {
  const logs = getLogs();
  logs.unshift({
    id: Date.now(),
    ...entry,
    created_at: new Date().toLocaleString("en-GB")
  });
  localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
}

function resetDemoData() {
  localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(INITIAL_CUSTOMERS));
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
  localStorage.removeItem(STORAGE_KEYS.LOGS);
}

function getRiskBadgeClass(level) {
  if (level === "Critical") return "badge-critical";
  if (level === "Medium") return "badge-medium";
  return "badge-low";
}

function updateAuthState() {
  const session = getCurrentSession();
  const loginScreen = document.getElementById("login-screen");
  const appShell = document.getElementById("app-shell");

  if (!session) {
    loginScreen.classList.remove("hidden");
    appShell.classList.add("hidden");
    return;
  }

  loginScreen.classList.add("hidden");
  appShell.classList.remove("hidden");

  document.getElementById("user-name").textContent = session.name;
  document.getElementById("user-role").textContent = `Role: ${session.role}`;

  const adminGroup = document.getElementById("admin-menu-group");
  if (session.role === "Admin") {
    adminGroup.classList.remove("hidden");
  } else {
    adminGroup.classList.add("hidden");
  }

  renderCustomersTable();
  renderLogsTable();
  renderUsersTable();
}

function renderCustomersTable() {
  const tbody = document.getElementById("customers-tbody");
  const riskFilter = document.getElementById("risk-filter").value;
  const planFilter = document.getElementById("plan-filter").value;
  const searchQuery = document.getElementById("search-input").value.trim().toLowerCase();

  const customers = getCustomers().map((c) => ({
    ...c,
    diagnostic: calculateChurnDiagnostic(c)
  }));

  const filtered = customers.filter((c) => {
    const matchesRisk = riskFilter === "All" || c.diagnostic.risk_level === riskFilter;
    const matchesPlan = planFilter === "All" || c.plan === planFilter;
    const matchesSearch = !searchQuery || c.company_name.toLowerCase().includes(searchQuery);
    return matchesRisk && matchesPlan && matchesSearch;
  });

  document.getElementById("customer-counter").textContent =
    `Showing: ${filtered.length} ${filtered.length === 1 ? "customer" : "customers"}`;

  tbody.innerHTML = filtered
    .map(
      (c, idx) => `
      <tr>
        <td>#${idx + 1}</td>
        <td><strong>${c.company_name}</strong></td>
        <td>${c.plan}</td>
        <td>${c.usage_time_min} min</td>
        <td>${c.error_tickets}</td>
        <td>${c.csat_score}/5</td>
        <td><strong>${c.diagnostic.churn_score.toFixed(1)}%</strong></td>
        <td>
          <span class="risk-badge ${getRiskBadgeClass(c.diagnostic.risk_level)}">
            ${c.diagnostic.risk_level}
          </span>
        </td>
        <td>
          <button class="btn-dss" type="button" onclick="openDiagnosticModal(${c.id})">
            DSS Action
          </button>
        </td>
      </tr>
    `
    )
    .join("");

  renderDashboard(customers);
}

function renderDashboard(customers) {
  const total = customers.length;
  const criticalCount = customers.filter((c) => c.diagnostic.risk_level === "Critical").length;
  const mediumCount = customers.filter((c) => c.diagnostic.risk_level === "Medium").length;
  const lowCount = customers.filter((c) => c.diagnostic.risk_level === "Low").length;

  const avgScore = total
    ? (customers.reduce((acc, c) => acc + c.diagnostic.churn_score, 0) / total).toFixed(1)
    : "0.0";

  const revenueAtRisk = customers
    .filter((c) => c.diagnostic.risk_level !== "Low")
    .reduce((acc, c) => acc + (Number(c.contract_value) || 0), 0);

  document.getElementById("kpi-grid").innerHTML = `
    <div class="kpi-card"><span>Total Customers</span><strong>${total}</strong></div>
    <div class="kpi-card"><span>Critical Risk</span><strong>${criticalCount}</strong></div>
    <div class="kpi-card"><span>Average Churn Score</span><strong>${avgScore}%</strong></div>
    <div class="kpi-card"><span>Revenue at Risk</span><strong>€${revenueAtRisk.toLocaleString("en-US")}</strong></div>
  `;

  document.getElementById("risk-summary").innerHTML = `
    <h3>Risk Level Distribution</h3>
    <p style="margin-top: 0.6rem;">
      Critical: <strong>${criticalCount}</strong> · Medium: <strong>${mediumCount}</strong> · Low: <strong>${lowCount}</strong>
    </p>
  `;
}

function renderLogsTable() {
  const logs = getLogs();
  const tbody = document.getElementById("logs-tbody");

  if (!logs.length) {
    tbody.innerHTML = `<tr><td colspan="6">No retention actions logged in this session yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = logs
    .map(
      (l) => `
      <tr>
        <td>${l.created_at}</td>
        <td><strong>${l.company_name}</strong></td>
        <td>${l.user_name || "—"}</td>
        <td>${l.action_type}</td>
        <td>${l.decision_time_seconds}s</td>
        <td>${l.notes || "—"}</td>
      </tr>
    `
    )
    .join("");
}

function renderUsersTable() {
  const tbody = document.getElementById("users-tbody");
  const users = getUsers();

  tbody.innerHTML = users
    .map(
      (u) => `
      <tr>
        <td><strong>${u.name}</strong></td>
        <td>${u.email}</td>
        <td>${u.role}</td>
        <td>${u.active ? "Active" : "Inactive"}</td>
        <td>${u.last_login}</td>
      </tr>
    `
    )
    .join("");
}

function openDiagnosticModal(customerId) {
  const customer = getCustomers().find((c) => c.id === customerId);
  if (!customer) return;

  selectedCustomer = customer;
  const diag = calculateChurnDiagnostic(customer);

  document.getElementById("modal-company").textContent = customer.company_name;
  document.getElementById("modal-plan").textContent = customer.plan;
  document.getElementById("modal-usage").textContent = `${customer.usage_time_min} min`;
  document.getElementById("modal-tickets").textContent = customer.error_tickets;
  document.getElementById("modal-csat").textContent = `${customer.csat_score} / 5`;

  document.getElementById("modal-score").textContent = `${diag.churn_score.toFixed(1)}%`;
  const badge = document.getElementById("modal-badge");
  badge.textContent = diag.risk_level;
  badge.className = `risk-badge ${getRiskBadgeClass(diag.risk_level)}`;

  document.getElementById("modal-factors").innerHTML = diag.riskFactors
    .map((f) => `<li>${f}</li>`)
    .join("");

  document.getElementById("modal-suggestion").textContent = diag.recommended_action;
  document.getElementById("action-select").value = diag.recommended_action;
  document.getElementById("notes-input").value = "";

  analysisStartMs = performance.now();
  const timerEl = document.getElementById("analysis-timer");
  timerEl.textContent = "0.0s";

  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    const seconds = ((performance.now() - analysisStartMs) / 1000).toFixed(1);
    timerEl.textContent = `${seconds}s`;
  }, 100);

  document.getElementById("modal-overlay").classList.remove("hidden");
}

function closeDiagnosticModal() {
  clearInterval(timerInterval);
  selectedCustomer = null;
  document.getElementById("modal-overlay").classList.add("hidden");
}

function switchView(viewName) {
  const session = getCurrentSession();
  if (viewName === "users" && session?.role !== "Admin") {
    viewName = "customers";
  }

  document.querySelectorAll(".view-section").forEach((sec) => sec.classList.add("hidden"));
  document.getElementById(`view-${viewName}`).classList.remove("hidden");

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });

  if (viewName === "telemetry") renderLogsTable();
  if (viewName === "users") renderUsersTable();
}

document.addEventListener("DOMContentLoaded", () => {
  updateAuthState();

  document.getElementById("login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;
    const errorEl = document.getElementById("login-error");

    const session = authenticateUser(email, password);
    if (!session) {
      errorEl.textContent = "Invalid credentials or inactive account.";
      errorEl.classList.remove("hidden");
      return;
    }

    errorEl.classList.add("hidden");
    updateAuthState();
    switchView("customers");
  });

  document.getElementById("logout-btn").addEventListener("click", () => {
    signOutUser();
    updateAuthState();
  });

  document.getElementById("risk-filter").addEventListener("change", renderCustomersTable);
  document.getElementById("plan-filter").addEventListener("change", renderCustomersTable);
  document.getElementById("search-input").addEventListener("input", renderCustomersTable);

  document.getElementById("reset-btn").addEventListener("click", () => {
    resetDemoData();
    renderCustomersTable();
    renderLogsTable();
    renderUsersTable();
  });

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  document.getElementById("close-modal-btn").addEventListener("click", closeDiagnosticModal);
  document.getElementById("cancel-modal-btn").addEventListener("click", closeDiagnosticModal);

  document.getElementById("dss-action-form").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!selectedCustomer) return;

    const session = getCurrentSession();
    const decisionSeconds = analysisStartMs
      ? ((performance.now() - analysisStartMs) / 1000).toFixed(1)
      : "0.0";

    const actionType = document.getElementById("action-select").value;
    const notes = document.getElementById("notes-input").value.trim();

    recordDecisionLog({
      customer_id: selectedCustomer.id,
      company_name: selectedCustomer.company_name,
      user_name: session ? session.name : "Manager",
      action_type: actionType,
      decision_time_seconds: decisionSeconds,
      notes
    });

    closeDiagnosticModal();
    renderLogsTable();
    switchView("telemetry");
  });
});