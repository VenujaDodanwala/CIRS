document.addEventListener("DOMContentLoaded", () => { // Wait for the DOM to be ready.
  const page = document.body.dataset.page; // Read the current page identifier.
  if (page === "report-issue") { // If we are on the report page,
    initReportIssue(); // Initialize the issue submission flow.
  } // Close report-issue guard.
  if (page === "my-issues") { // If we are on the tracking page,
    initMyIssues(); // Initialize the issue list rendering.
  } // Close my-issues guard.
}); // Close DOMContentLoaded listener.
// Spacer for readability.
function initReportIssue() { // Set up the report-issue form.
  const form = document.getElementById("issue-form"); // Get the form element.
  if (!form) { // If the form is missing,
    return; // Stop initialization.
  } // Close missing-form guard.

  form.addEventListener("submit", async (event) => { // Handle form submission.
    event.preventDefault(); // Prevent the default page reload.

    const category = document.getElementById("category"); // Grab category select.
    const location = document.getElementById("location"); // Grab location input.
    const description = document.getElementById("description"); // Grab description textarea.
    const imageInput = document.getElementById("image"); // Grab image file input.
    const success = document.getElementById("form-success"); // Grab success message holder.

    clearErrors(); // Reset any previous validation messages.

    let hasError = false; // Track overall validation state.
    if (!category.value) { // Validate category selection.
      setError("category-error", "Please select a category."); // Show category error.
      hasError = true; // Mark validation as failed.
    } // Close category validation.
    if (!location.value.trim()) { // Validate location text.
      setError("location-error", "Please provide a location."); // Show location error.
      hasError = true; // Mark validation as failed.
    } // Close location validation.
    if (description.value.trim().length < 10) { // Validate minimum description length.
      setError("description-error", "Description must be at least 10 characters."); // Show description error.
      hasError = true; // Mark validation as failed.
    } // Close description validation.

    if (hasError) { // If any validation failed,
      return; // Stop submission.
    } // Close validation guard.

    let imageBase64 = ""; // Prepare the Base64 field for optional image data.
    const file = imageInput.files[0]; // Read the first selected image file.
    if (file) { // If the user attached a file,
      try { // Try converting it to Base64.
        imageBase64 = await readFileAsDataURL(file); // Read file as data URL.
      } catch (error) { // Handle file read failures.
        setError("description-error", "Image upload failed. Try another file."); // Show upload error.
        return; // Stop submission.
      } // Close file read error handling.
    } // Close file optional block.

    const issue = { // Build the issue object to store.
      id: generateId(), // Generate a unique identifier.
      createdAt: new Date().toISOString(), // Store the creation timestamp.
      category: category.value, // Store the selected category.
      location: location.value.trim(), // Store the cleaned location text.
      description: description.value.trim(), // Store the cleaned description text.
      imageBase64, // Store the optional Base64 image.
      status: "Pending", // Set the initial status.
      history: [{ date: new Date().toISOString(), action: "Created as Pending" }], // Add initial history entry.
    }; // Close issue object.

    addIssue(issue); // Save the new issue to LocalStorage.
    success.textContent = "Issue submitted successfully. Redirecting..."; // Show success message.
    form.reset(); // Reset the form fields.

    setTimeout(() => { // Delay redirect for feedback visibility.
      window.location.href = "my-issues.html"; // Navigate to the tracking page.
    }, 1200); // Use a 1.2s delay before redirect.
  }); // Close submit listener.
} // Close initReportIssue.
// Spacer for readability.
function initMyIssues() { // Set up the issue list view.
  const list = document.getElementById("issues-list"); // Get the list container.
  const emptyState = document.getElementById("empty-state"); // Get the empty state element.
  const statusFilter = document.getElementById("status-filter"); // Get status filter select.
  const searchInput = document.getElementById("search-input"); // Get search input.

  if (!list) { // If list container is missing,
    return; // Stop initialization.
  } // Close missing-list guard.

  const render = () => { // Define a render function for the list.
    const issues = getIssues(); // Load all issues from LocalStorage.
    const status = statusFilter.value; // Read the selected status filter.
    const keyword = searchInput.value.trim(); // Read and trim the search term.

    const filtered = issues.filter((issue) => { // Filter issues by status and keyword.
      const statusMatch = status === "All" || issue.status === status; // Check status match.
      return statusMatch && matchesKeyword(issue, keyword); // Return issues that match both criteria.
    }); // Close filter callback.

    while (list.firstChild) { // Remove existing cards before re-render.
      list.removeChild(list.firstChild); // Remove the first child node.
    } // Close cleanup loop.

    if (filtered.length === 0) { // If no issues match,
      emptyState.hidden = false; // Show the empty state.
      return; // Stop rendering.
    } // Close empty list guard.

    emptyState.hidden = true; // Hide the empty state when items exist.
    filtered // Start processing filtered issues.
      .slice() // Clone the list to avoid mutation.
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) // Sort newest first.
      .forEach((issue) => { // Render each issue.
        list.appendChild(createIssueCard(issue)); // Create and append a card for the issue.
      }); // Close forEach.
  }; // Close render function.

  statusFilter.addEventListener("change", render); // Re-render on status change.
  searchInput.addEventListener("input", render); // Re-render on search input.
  render(); // Initial render on page load.
} // Close initMyIssues.
// Spacer for readability.
function createIssueCard(issue) { // Build a card element for a single issue.
  const card = document.createElement("article"); // Create the card container.
  card.className = "issue-card"; // Apply card styling.

  const heading = document.createElement("h3"); // Create the title element.
  heading.textContent = issue.category; // Set the title to the category.

  const meta = document.createElement("div"); // Create a meta info container.
  meta.className = "issue-meta"; // Apply meta styling.
  meta.textContent = `${issue.location} • ${formatDate(issue.createdAt)}`; // Show location and date.

  const desc = document.createElement("p"); // Create description preview.
  desc.textContent = issue.description.length > 120 // Check if description is long.
    ? `${issue.description.slice(0, 117)}...` // Truncate long descriptions.
    : issue.description; // Use full description for short text.

  const badge = document.createElement("span"); // Create status badge.
  badge.className = `status-badge ${statusClass(issue.status)}`; // Assign status styling.
  badge.textContent = issue.status; // Set badge text to status.

  const details = document.createElement("details"); // Create expandable details section.
  details.className = "details"; // Apply details styling.

  const summary = document.createElement("summary"); // Create the summary toggle.
  summary.textContent = "View Details"; // Label the toggle.

  const fullDesc = document.createElement("p"); // Create full description element.
  fullDesc.textContent = issue.description; // Set full description text.

  details.appendChild(summary); // Add summary to details.
  details.appendChild(fullDesc); // Add description to details.

  if (issue.imageBase64) { // If an image exists,
    const image = document.createElement("img"); // Create an image element.
    image.src = issue.imageBase64; // Set image source to Base64.
    image.alt = "Issue attachment"; // Provide alt text.
    image.loading = "lazy"; // Defer image loading.
    details.appendChild(image); // Add image to details.
  } // Close image block.

  const timeline = document.createElement("ul"); // Create a history list.
  timeline.className = "timeline"; // Apply timeline styling.
  issue.history.forEach((entry) => { // Loop through history entries.
    const item = document.createElement("li"); // Create a history item.
    item.textContent = `${formatDate(entry.date)} — ${entry.action}`; // Show date and action.
    timeline.appendChild(item); // Add item to the timeline list.
  }); // Close history loop.
  details.appendChild(timeline); // Add timeline to details.

  card.appendChild(heading); // Add heading to card.
  card.appendChild(meta); // Add meta to card.
  card.appendChild(badge); // Add badge to card.
  card.appendChild(desc); // Add description preview to card.
  card.appendChild(details); // Add details section to card.

  return card; // Return the completed card element.
} // Close createIssueCard.
// Spacer for readability.
function statusClass(status) { // Map status text to CSS class.
  if (status === "Resolved") { // If resolved,
    return "status-resolved"; // Use resolved styling.
  } // Close resolved check.
  if (status === "In Progress") { // If in progress,
    return "status-progress"; // Use in-progress styling.
  } // Close in-progress check.
  return "status-pending"; // Default to pending styling.
} // Close statusClass.
// Spacer for readability.
function setError(id, message) { // Write an error message into a field.
  const el = document.getElementById(id); // Find the error element.
  if (el) { // If it exists,
    el.textContent = message; // Set the error text.
  } // Close element guard.
} // Close setError.
// Spacer for readability.
function clearErrors() { // Clear all form error messages.
  ["category-error", "location-error", "description-error"].forEach((id) => { // Iterate each error id.
    const el = document.getElementById(id); // Locate the error element.
    if (el) { // If the element exists,
      el.textContent = ""; // Clear the message.
    } // Close element guard.
  }); // Close forEach loop.
} // Close clearErrors.
