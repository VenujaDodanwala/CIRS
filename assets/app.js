const STORAGE_KEY = "cirs_issues"; // Store the LocalStorage key for issue data.
const ADMIN_SESSION_KEY = "cirs_admin_session"; // Store the sessionStorage key for admin auth.
const STATUS_OPTIONS = ["Pending", "In Progress", "Resolved"]; // Define the allowed status values.
// Spacer for readability.
function getIssues() { // Read all issues from LocalStorage.
  const raw = localStorage.getItem(STORAGE_KEY); // Fetch the raw JSON string.
  if (!raw) { // Handle empty storage.
    return []; // Return an empty list when nothing is stored.
  } // Close empty-storage guard.
  try { // Attempt to parse JSON safely.
    const parsed = JSON.parse(raw); // Parse the stored JSON string.
    return Array.isArray(parsed) ? parsed : []; // Ensure the result is an array.
  } catch (error) { // Catch malformed JSON or parse errors.
    return []; // Fallback to an empty list on error.
  } // Close try/catch.
} // Close getIssues.
// Spacer for readability.
function saveIssues(issues) { // Persist the full issues list to LocalStorage.
  localStorage.setItem(STORAGE_KEY, JSON.stringify(issues)); // Serialize and store issues.
} // Close saveIssues.
// Spacer for readability.
function generateId() { // Build a unique issue identifier.
  return `ISS-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`; // Combine timestamp and random token.
} // Close generateId.
// Spacer for readability.
function formatDate(iso) { // Format ISO timestamps for display.
  return new Date(iso).toLocaleString(); // Convert ISO string to a readable date/time.
} // Close formatDate.
// Spacer for readability.
function appendHistory(issue, action) { // Add a status/history entry to an issue.
  if (!Array.isArray(issue.history)) { // Ensure the history field exists and is an array.
    issue.history = []; // Initialize history if missing.
  } // Close history guard.
  issue.history.push({ date: new Date().toISOString(), action }); // Push a new history record.
} // Close appendHistory.
// Spacer for readability.
function addIssue(issue) { // Add a new issue to storage.
  const issues = getIssues(); // Load existing issues.
  issues.push(issue); // Append the new issue.
  saveIssues(issues); // Persist the updated list.
} // Close addIssue.
// Spacer for readability.
function updateIssueStatus(id, newStatus) { // Update a specific issue's status.
  const issues = getIssues(); // Load existing issues.
  const issue = issues.find((item) => item.id === id); // Find the matching issue by id.
  if (!issue) { // Handle missing issue.
    return null; // Return null if not found.
  } // Close missing-issue guard.
  if (issue.status !== newStatus) { // Only update if status actually changes.
    issue.status = newStatus; // Set the new status.
    appendHistory(issue, `Status changed to ${newStatus}`); // Log the status change.
    saveIssues(issues); // Persist the change.
  } // Close status-change guard.
  return issue; // Return the updated issue.
} // Close updateIssueStatus.
// Spacer for readability.
function matchesKeyword(issue, keyword) { // Check if an issue matches a search term.
  if (!keyword) { // If no keyword provided,
    return true; // Always match.
  } // Close empty-keyword guard.
  const haystack = `${issue.category} ${issue.location} ${issue.description}`.toLowerCase(); // Build a searchable string.
  return haystack.includes(keyword.toLowerCase()); // Return true if keyword is found.
} // Close matchesKeyword.
// Spacer for readability.
function readFileAsDataURL(file) { // Convert an uploaded file to a Base64 data URL.
  return new Promise((resolve, reject) => { // Return a promise for async file reading.
    const reader = new FileReader(); // Create a FileReader instance.
    reader.onload = () => resolve(reader.result); // Resolve when reading completes.
    reader.onerror = () => reject(new Error("File read failed")); // Reject on read errors.
    reader.readAsDataURL(file); // Start reading the file as a data URL.
  }); // Close Promise.
} // Close readFileAsDataURL.
// Spacer for readability.
function isAdminLoggedIn() { // Check if admin session is active.
  return sessionStorage.getItem(ADMIN_SESSION_KEY) === "true"; // Compare session flag to true.
} // Close isAdminLoggedIn.
// Spacer for readability.
function setAdminSession(active) { // Set or clear the admin session flag.
  sessionStorage.setItem(ADMIN_SESSION_KEY, active ? "true" : "false"); // Write the session flag.
} // Close setAdminSession.
