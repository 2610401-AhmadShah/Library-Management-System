const CSV_FILE_PATH = "data/LibTrack_Books.csv";
const BOOKS_STORAGE_KEY = "libtrack_books";
let allBooks = [];
document.addEventListener("DOMContentLoaded", () => {
  loadBooksData();
  document.getElementById("searchInput").addEventListener("input", applyFilters);
  document.getElementById("categoryFilter").addEventListener("change", applyFilters);
  document.getElementById("availabilityFilter").addEventListener("change", applyFilters);
});
async function loadBooksData()
{
  try {
    const savedBooks = localStorage.getItem(BOOKS_STORAGE_KEY);
    if (savedBooks)
      {
      allBooks = JSON.parse(savedBooks);
    }
    else
      {
      const response = await fetch(CSV_FILE_PATH);
      if (!response.ok)
        {
        throw new Error("Could not load data/LibTrack_Books.csv");
      }
      const csvText = await response.text();
      allBooks = parseCSV(csvText);
      localStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(allBooks));
    }
    populateCategoryDropdown(allBooks);
    renderBookCards(allBooks);
  } catch (error) {
    showError("Error loading book catalog: " + error.message);
  }
}
function parseCSV(csvText) {
  if (!csvText.trim()) return [];
  const lines = csvText.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = splitCSVLine(lines[0]).map(h => h.trim());
  const books = [];
  for (let i = 1; i < lines.length; i++)
    {
    if (!lines[i].trim()) continue;
    const values = splitCSVLine(lines[i]);
    const book = {};
    headers.forEach((header, index) =>
      {
      book[header] = values[index] ? values[index].trim() : "";
    });

    books.push(book);
  }
  return books;
}
function splitCSVLine(line)
{
  const result = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++)
    {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    }
    else if (char === "," && !inQuotes)
      {
      result.push(current);
      current = "";
    }
    else
      {
      current += char;
    }
  }
  result.push(current);
  return result;
}
function populateCategoryDropdown(books) {
  const categorySelect = document.getElementById("categoryFilter");
  const categories = [...new Set(books.map(b => b["Category"]).filter(Boolean))].sort();
  categories.forEach(category => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categorySelect.appendChild(option);
    categorySelect.innerHTML = '<option value="All">All Categories</option>';
  });
}
function applyFilters() {
  const searchTerm = document.getElementById("searchInput").value.trim().toLowerCase();
  const selectedCategory = document.getElementById("categoryFilter").value;
  const selectedAvailability = document.getElementById("availabilityFilter").value;
  const filteredBooks = allBooks.filter(book => {
    const title = (book["Title"] || "").toLowerCase();
    const author = (book["Author"] || "").toLowerCase();
    const category = book["Category"] || "";
    const status = book["Availability Status"] || "";
    const matchesSearch = title.includes(searchTerm) || author.includes(searchTerm);
    const matchesCategory = selectedCategory === "All" || category === selectedCategory;
    const matchesAvailability = selectedAvailability === "All" || status === selectedAvailability;
    return matchesSearch && matchesCategory && matchesAvailability;
  });
  renderBookCards(filteredBooks);
}
function renderBookCards(books) {
  const container = document.getElementById("bookCardsContainer");
  const countBadge = document.getElementById("bookCountBadge");
  countBadge.textContent = `Showing ${books.length} of ${allBooks.length} books`;
  container.innerHTML = "";
  if (books.length === 0)
    {
    container.innerHTML = `
      <div class="col-12">
        <div class="alert alert-warning text-center">
          No books match your search or filter criteria.
        </div>
      </div>`;
    return;
  }
  books.forEach(book => {
    const bookId = book["Book ID"] || "N/A";
    const isbn = book["ISBN"] || "N/A";
    const title = book["Title"] || "Untitled";
    const author = book["Author"] || "Unknown Author";
    const category = book["Category"] || "General";
    const shelf = book["Shelf Location"] || "N/A";
    const status = book["Availability Status"] || "Not Available";
    let badgeClass = "bg-secondary";
    if (status === "Available") badgeClass = "bg-success";
    else if (status === "Issued") badgeClass = "bg-warning text-dark";
    else if (status === "Not Available") badgeClass = "bg-danger";
    const cardCol = document.createElement("div");
    cardCol.className = "col";
    cardCol.innerHTML = `
      <div class="card h-100 shadow-sm">
        <div class="card-header d-flex justify-content-between align-items-center bg-white">
          <span class="fw-bold text-primary">${escapeHTML(bookId)}</span>
          <span class="badge ${badgeClass}">${escapeHTML(status)}</span>
        </div>
        <div class="card-body">
          <h5 class="card-title">${escapeHTML(title)}</h5>
          <h6 class="card-subtitle mb-3 text-muted">by ${escapeHTML(author)}</h6>
          <ul class="list-unstyled small mb-0">
            <li><strong>ISBN:</strong> ${escapeHTML(isbn)}</li>
            <li><strong>Category:</strong> ${escapeHTML(category)}</li>
            <li><strong>Shelf Location:</strong> ${escapeHTML(shelf)}</li>
          </ul>
        </div>
        <div class="card-footer bg-transparent border-top-0">
          ${
            status === "Available"
              ? `<a href="student-portal.html?bookId=${encodeURIComponent(bookId)}" class="btn btn-sm btn-outline-primary w-100">Reserve This Book</a>`
              : `<button class="btn btn-sm btn-outline-secondary w-100" disabled>Unavailable for Reservation</button>`
          }
        </div>
      </div>
    `;
    container.appendChild(cardCol);
  });
}
function showError(message)
{
  const alertBox = document.getElementById("catalogAlert");
  alertBox.textContent = message;
  alertBox.classList.remove("d-none");
}
function escapeHTML(str)
{
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
