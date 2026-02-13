document.addEventListener("DOMContentLoaded", () => { // Wait for the DOM to finish loading.
  const page = document.body.dataset.page; // Read the page identifier from the body.
  if (page === "admin-login") { // If we are on the admin login page,
    initAdminLogin(); // Initialize the login behavior.
  } // Close admin-login guard.
  if (page === "admin-dashboard") { // If we are on the admin dashboard,
    initAdminDashboard(); // Initialize the dashboard behavior.
  } // Close admin-dashboard guard.
}); // Close DOMContentLoaded listener.
// Spacer for readability.
function initAdminLogin() { // Set up the admin login form.
  const form = document.getElementById("admin-login-form"); // Get the login form.
  const error = document.getElementById("login-error"); // Get the error message area.
  if (!form) { // If the form is missing,
    return; // Stop initialization.
  } // Close missing-form guard.

  if (isAdminLoggedIn()) { // If a session already exists,
    window.location.href = "admin-dashboard.html"; // Redirect to the dashboard.
    return; // Stop further login setup.
  } // Close session guard.

  form.addEventListener("submit", (event) => { // Handle login form submission.
    event.preventDefault(); // Prevent default form navigation.
    const username = document.getElementById("username").value.trim(); // Read username.
    const password = document.getElementById("password").value.trim(); // Read password.

    if (username === "admin" && password === "admin123") { // Validate demo credentials.
      setAdminSession(true); // Mark the admin session as active.
      window.location.href = "admin-dashboard.html"; // Redirect to dashboard.
      return; // Stop after successful login.
    } // Close credential check.

    error.textContent = "Invalid credentials. Use admin / admin123."; // Show login error.
  }); // Close submit listener.
} // Close initAdminLogin.
// Spacer for readability.
function initAdminDashboard() { // Set up the admin dashboard UI.
  if (!isAdminLoggedIn()) { // Guard access if not logged in.
    window.location.href = "admin-login.html"; // Redirect to login.
    return; // Stop dashboard setup.
  } // Close auth guard.

  const statusFilter = document.getElementById("admin-status"); // Get status filter.
  const categoryFilter = document.getElementById("admin-category"); // Get category filter.
  const searchInput = document.getElementById("admin-search"); // Get search input.
  const sortSelect = document.getElementById("admin-sort"); // Get sort select.
  const tbody = document.getElementById("admin-issues"); // Get table body.
  const empty = document.getElementById("admin-empty"); // Get empty state element.
  const issueCount = document.getElementById("issue-count"); // Get result count label.

  const totalCount = document.getElementById("total-count"); // Get total count widget.
  const pendingCount = document.getElementById("pending-count"); // Get pending count widget.
  const progressCount = document.getElementById("progress-count"); // Get in-progress count widget.
  const resolvedCount = document.getElementById("resolved-count"); // Get resolved count widget.

  const exportBtn = document.getElementById("export-csv"); // Get CSV export button.
  const printBtn = document.getElementById("print-btn"); // Get print button.
  const seedBtn = document.getElementById("seed-btn"); // Get seed data button.
  const logoutBtn = document.getElementById("logout-btn"); // Get logout button.

  const render = () => { // Define a render function for the issue table.
    const issues = getIssues(); // Load all issues from storage.
    const status = statusFilter.value; // Read selected status.
    const category = categoryFilter.value; // Read selected category.
    const keyword = searchInput.value.trim(); // Read and trim search keyword.

    const filtered = issues.filter((issue) => { // Filter issues by criteria.
      const statusMatch = status === "All" || issue.status === status; // Check status filter.
      const categoryMatch = category === "All" || issue.category === category; // Check category filter.
      return statusMatch && categoryMatch && matchesKeyword(issue, keyword); // Apply all filters.
    }); // Close filter callback.

    const sorted = filtered.slice().sort((a, b) => { // Clone and sort the filtered list.
      const diff = new Date(b.createdAt) - new Date(a.createdAt); // Compare creation times.
      return sortSelect.value === "newest" ? diff : -diff; // Choose sort direction.
    }); // Close sort.

    while (tbody.firstChild) { // Clear existing rows.
      tbody.removeChild(tbody.firstChild); // Remove the first row.
    } // Close table cleanup loop.

    if (sorted.length === 0) { // If no items to show,
      empty.hidden = false; // Display the empty state.
    } else { // Otherwise,
      empty.hidden = true; // Hide the empty state.
    } // Close empty state toggle.

    sorted.forEach((issue) => { // Render each issue row.
      tbody.appendChild(createAdminRow(issue, render)); // Add row and pass refresh callback.
    }); // Close row rendering loop.

    issueCount.textContent = `${sorted.length} showing`; // Update count label.
    updateSummary(issues, totalCount, pendingCount, progressCount, resolvedCount); // Refresh summary widgets.
  }; // Close render function.

  statusFilter.addEventListener("change", render); // Re-render on status change.
  categoryFilter.addEventListener("change", render); // Re-render on category change.
  searchInput.addEventListener("input", render); // Re-render on search input.
  sortSelect.addEventListener("change", render); // Re-render on sort change.

  exportBtn.addEventListener("click", () => exportCsv(getIssues())); // Export all issues to CSV.
  printBtn.addEventListener("click", () => window.print()); // Trigger print dialog.
  seedBtn.addEventListener("click", seedDemoData); // Seed demo issues.
  logoutBtn.addEventListener("click", () => { // Handle logout.
    setAdminSession(false); // Clear admin session flag.
    window.location.href = "admin-login.html"; // Redirect to login screen.
  }); // Close logout handler.

  render(); // Perform initial render.
} // Close initAdminDashboard.
// Spacer for readability.
function createAdminRow(issue, onStatusChange) { // Build a table row for an issue.
  const row = document.createElement("tr"); // Create the row element.

  const idCell = document.createElement("td"); // Create ID cell.
  idCell.textContent = issue.id; // Fill in the issue id.

  const categoryCell = document.createElement("td"); // Create category cell.
  categoryCell.textContent = issue.category; // Fill in the category.

  const locationCell = document.createElement("td"); // Create location cell.
  locationCell.textContent = issue.location; // Fill in the location.

  const descCell = document.createElement("td"); // Create description cell.
  descCell.textContent = issue.description.length > 80 // Decide if truncation is needed.
    ? `${issue.description.slice(0, 77)}...` // Shorten long descriptions.
    : issue.description; // Keep short descriptions intact.

  const statusCell = document.createElement("td"); // Create status cell.
  const badge = document.createElement("span"); // Create status badge element.
  badge.className = `status-badge ${statusClass(issue.status)}`; // Apply status class.
  badge.textContent = issue.status; // Fill in the status text.
  statusCell.appendChild(badge); // Add badge to the status cell.

  const dateCell = document.createElement("td"); // Create date cell.
  dateCell.textContent = formatDate(issue.createdAt); // Fill in the created date.

  const updateCell = document.createElement("td"); // Create update cell.
  const select = document.createElement("select"); // Create dropdown for status changes.
  STATUS_OPTIONS.forEach((status) => { // Populate dropdown options.
    const option = document.createElement("option"); // Create a select option.
    option.value = status; // Set option value.
    option.textContent = status; // Set option label.
    if (status === issue.status) { // If option equals current status,
      option.selected = true; // Mark it as selected.
    } // Close selected check.
    select.appendChild(option); // Add option to select.
  }); // Close options loop.

  select.addEventListener("change", () => { // Handle status change.
    updateIssueStatus(issue.id, select.value); // Update issue in storage.
    if (typeof onStatusChange === "function") { // If a callback is provided,
      onStatusChange(); // Re-render the dashboard.
    } // Close callback guard.
  }); // Close change listener.

  updateCell.appendChild(select); // Add dropdown to update cell.

  row.appendChild(idCell); // Add ID cell to row.
  row.appendChild(categoryCell); // Add category cell to row.
  row.appendChild(locationCell); // Add location cell to row.
  row.appendChild(descCell); // Add description cell to row.
  row.appendChild(statusCell); // Add status cell to row.
  row.appendChild(dateCell); // Add date cell to row.
  row.appendChild(updateCell); // Add update cell to row.

  return row; // Return the completed row.
} // Close createAdminRow.
// Spacer for readability.
function updateSummary(issues, totalCount, pendingCount, progressCount, resolvedCount) { // Update summary widgets.
  totalCount.textContent = issues.length; // Set total count.
  pendingCount.textContent = issues.filter((i) => i.status === "Pending").length; // Set pending count.
  progressCount.textContent = issues.filter((i) => i.status === "In Progress").length; // Set in-progress count.
  resolvedCount.textContent = issues.filter((i) => i.status === "Resolved").length; // Set resolved count.
} // Close updateSummary.
// Spacer for readability.
function exportCsv(issues) { // Export the issue list to a CSV file.
  if (!issues.length) { // If there are no issues,
    alert("No issues to export."); // Inform the user.
    return; // Stop export.
  } // Close empty-issues guard.

  const headers = [ // Define CSV headers.
    "ID", // Header for id.
    "Category", // Header for category.
    "Location", // Header for location.
    "Description", // Header for description.
    "Status", // Header for status.
    "Created At", // Header for created date.
  ]; // Close headers array.

  const rows = issues.map((issue) => [ // Convert issues into row arrays.
    issue.id, // Include id.
    issue.category, // Include category.
    issue.location, // Include location.
    issue.description, // Include description.
    issue.status, // Include status.
    issue.createdAt, // Include created date.
  ]); // Close rows mapping.

  const csv = [headers, ...rows] // Combine headers and rows.
    .map((row) => row.map(escapeCsv).join(",")) // Escape and join each row.
    .join("\n"); // Join rows with new lines.

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" }); // Create a CSV blob.
  const url = URL.createObjectURL(blob); // Create a download URL.
  const link = document.createElement("a"); // Create a temporary link.
  link.href = url; // Set link destination.
  link.download = `cirs-issues-${new Date().toISOString().slice(0, 10)}.csv`; // Set file name.
  document.body.appendChild(link); // Add link to the DOM.
  link.click(); // Trigger download.
  document.body.removeChild(link); // Remove link from DOM.
  URL.revokeObjectURL(url); // Release the object URL.
} // Close exportCsv.
// Spacer for readability.
function escapeCsv(value) { // Escape values for CSV output.
  const stringValue = String(value ?? ""); // Normalize to string.
  if (stringValue.includes(",") || stringValue.includes("\n") || stringValue.includes("\"")) { // Check for special chars.
    return `"${stringValue.replace(/\"/g, '""')}"`; // Escape quotes and wrap in quotes.
  } // Close special-char check.
  return stringValue; // Return unmodified string.
} // Close escapeCsv.
// Spacer for readability.
function seedDemoData() { // Insert demo issues into LocalStorage.
  const existing = getIssues(); // Load current issues.
  if (existing.length > 0) { // If issues already exist,
    const proceed = window.confirm("Seed demo data? This will add more issues."); // Ask before adding.
    if (!proceed) { // If user cancels,
      return; // Stop seeding.
    } // Close cancel guard.
  } // Close existing-data guard.

  const now = Date.now(); // Capture current time for timestamps.
  const samples = [ // Define sample issues.
    { // Sample issue 1.
      id: generateId(), // Generate sample id.
      createdAt: new Date(now - 86400000).toISOString(), // Set created time 1 day ago.
      category: "Wi-Fi/Internet", // Set sample category.
      location: "Library Level 2", // Set sample location.
      description: "Wi-Fi drops every 10 minutes near the west wing desks.", // Set sample description.
      imageBase64: "", // Leave image empty.
      status: "Pending", // Set status.
      history: [{ date: new Date(now - 86400000).toISOString(), action: "Created as Pending" }], // Set history.
    }, // Close sample issue 1.
    { // Sample issue 2.
      id: generateId(), // Generate sample id.
      createdAt: new Date(now - 43200000).toISOString(), // Set created time 12 hours ago.
      category: "Lighting/Electricity", // Set sample category.
      location: "Auditorium A", // Set sample location.
      description: "Stage left lights flicker continuously during classes.", // Set sample description.
      imageBase64: "", // Leave image empty.
      status: "In Progress", // Set status.
      history: [ // Set history array.
        { date: new Date(now - 43200000).toISOString(), action: "Created as Pending" }, // Initial history.
        { date: new Date(now - 21600000).toISOString(), action: "Status changed to In Progress" }, // Progress update.
      ], // Close history array.
    }, // Close sample issue 2.
    { // Sample issue 3.
      id: generateId(), // Generate sample id.
      createdAt: new Date(now - 172800000).toISOString(), // Set created time 2 days ago.
      category: "Cleanliness", // Set sample category.
      location: "Hostel Block C", // Set sample location.
      description: "Overflowing bins in the common kitchen area.", // Set sample description.
      imageBase64: "", // Leave image empty.
      status: "Resolved", // Set status.
      history: [ // Set history array.
        { date: new Date(now - 172800000).toISOString(), action: "Created as Pending" }, // Initial history.
        { date: new Date(now - 129600000).toISOString(), action: "Status changed to In Progress" }, // Progress update.
        { date: new Date(now - 86400000).toISOString(), action: "Status changed to Resolved" }, // Resolution update.
      ], // Close history array.
    }, // Close sample issue 3.
  ]; // Close samples array.

  saveIssues(existing.concat(samples)); // Save current + sample issues.
  window.location.reload(); // Reload to reflect new data.
} // Close seedDemoData.
// Spacer for readability.
function statusClass(status) { // Map status to badge class.
  if (status === "Resolved") { // If resolved,
    return "status-resolved"; // Use resolved badge class.
  } // Close resolved check.
  if (status === "In Progress") { // If in progress,
    return "status-progress"; // Use in-progress badge class.
  } // Close in-progress check.
  return "status-pending"; // Default to pending badge class.
} // Close statusClass.
