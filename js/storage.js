//localStorage keys used to persist application state across reloads
const STORAGE_KEYS = {
  CUSTOMERS: "churnguard_customers_v1",
  LOGS: "churnguard_logs_v1",
  USERS: "churnguard_users_v1",
  SESSION: "churnguard_session_v1"
};

//Default seed users for authentication and role-based access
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

//Default seed customer records used for churn scoring and monitoring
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

//Retrieves stored users or seeds initial users on first run
function getUsers() {
  const raw = localStorage.getItem(STORAGE_KEYS.USERS);
  if (!raw) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
    return [...INITIAL_USERS];
  }
  return JSON.parse(raw);
}

//Validates active user credentials, updates last login timestamp, and saves session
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

//Returns the currently authenticated user session or null
function getCurrentSession() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSION) || "null");
}

//Clears the active session from localStorage
function signOutUser() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
}

//Retrieves stored customers or seeds initial demo customers on first run
function getCustomers() {
  const raw = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
  if (!raw) {
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(INITIAL_CUSTOMERS));
    return [...INITIAL_CUSTOMERS];
  }
  return JSON.parse(raw);
}

//Returns all logged retention actions and HCI decision telemetry entries
function getLogs() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.LOGS) || "[]");
}

//Prepends a new retention decision log entry with a timestamp
function recordDecisionLog(entry) {
  const logs = getLogs();
  logs.unshift({
    id: Date.now(),
    ...entry,
    created_at: new Date().toLocaleString("en-GB")
  });
  localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
}

//Restores initial seed data and clears recorded decision logs
function resetDemoData() {
  localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(INITIAL_CUSTOMERS));
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
  localStorage.removeItem(STORAGE_KEYS.LOGS);
}