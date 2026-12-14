const CSV_FILE_PATH = "data/LibTrack_Books.csv";
const BOOKS_STORAGE_KEY = "libtrack_books";
const RESERVATIONS_STORAGE_KEY = "libtrack_reservations";
const RECORDS_STORAGE_KEY = "libtrack_borrowing_records";
const FINE_PER_DAY = 50;
let booksList = [];
document.addEventListener("DOMContentLoaded", async () => {
  await loadBooksForPortal();
  renderSavedReservations();
  const urlParams = new URLSearchParams(window.location.search);
  const preselectedBookId = urlParams.get("bookId");
  if (preselectedBookId)
    {
    document.getElementById("bookSelect").value = preselectedBookId;
  }
  document.getElementById("reservationForm").addEventListener("submit", handleReservationSubmit);
  document.getElementById("lookupForm").addEventListener("submit", handleRecordLookup);
});
async function loadBooksForPortal()
{
  try
  {
    const savedBooks = localStorage.getItem(BOOKS_STORAGE_KEY);
    if (savedBooks)
      {
      booksList = JSON.parse(savedBooks);
    }
    else
      {
      const response = await fetch(CSV_FILE_PATH);
      if (!response.ok) throw new Error("Failed to load CSV file.");
      const csvText = await response.text();
      booksList = parseCSV(csvText);
      localStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(booksList));
    }
    populateBookDropdown();
  } catch (error) {
    showFeedback("danger", "Could not load book list: " + error.message);
  }
}
function populateBookDropdown()
{
  const select = document.getElementById("bookSelect");
  select.innerHTML = '<option value="">-- Choose a book --</option>';
  booksList.forEach(book =>
    {
    const bookId = book["Book ID"];
    const title = book["Title"];
    const status = book["Availability Status"];
    const option = document.createElement("option");
    option.value = bookId;
    option.textContent = `${bookId} - ${title} (${status})`;
    if (status !== "Available")
      {
      option.disabled = true;
    }
    select.appendChild(option);
  });
}
function handleReservationSubmit(event)
{
  event.preventDefault();
  const studentName = document.getElementById("studentName").value.trim();
  const rollNumber = document.getElementById("rollNumber").value.trim();
  const selectedBookId = document.getElementById("bookSelect").value.trim();
  if (!studentName || !rollNumber || !selectedBookId)
    {
    showFeedback("danger", "Please fill in all required fields.");
    return;
  }
  const rollRegex = /^\d{7}$/;
  if (!rollRegex.test(rollNumber))
    {
    showFeedback("danger", "Invalid Roll Number. Please enter a 7-digit number (e.g., 2610389).");
    return;
  }
  const book = booksList.find(b => b["Book ID"] === selectedBookId);
  if (!book)
    {
    showFeedback("danger", "Selected book does not exist in the catalog.");
    return;
  }
  if (book["Availability Status"] !== "Available") {
    showFeedback("danger", "Sorry, this book is currently not available for reservation.");
    return;
  }
  const existingReservations = JSON.parse(localStorage.getItem(RESERVATIONS_STORAGE_KEY) || "[]");
  const alreadyPending = existingReservations.some(
    r => r.rollNumber === rollNumber && r.bookId === selectedBookId && r.status === "Pending"
  );
  if (alreadyPending)
    {
    showFeedback("warning", "You already have a Pending reservation request for this book.");
    return;
  }
  const newReservation =
  {
    reservationId: "RES-" + Date.now(),
    studentName: studentName,
    rollNumber: rollNumber,
    bookId: book["Book ID"],
    bookTitle: book["Title"],
    requestDate: new Date().toISOString().split("T")[0],
    status: "Pending"
  };
  existingReservations.push(newReservation);
  localStorage.setItem(RESERVATIONS_STORAGE_KEY, JSON.stringify(existingReservations));
  showFeedback("success", `Reservation submitted! Request ID: ${newReservation.reservationId} (Status: Pending).`);
  document.getElementById("reservationForm").reset();
  renderSavedReservations();
}
function renderSavedReservations()
{
  const tbody = document.getElementById("savedReservationsBody");
  const reservations = JSON.parse(localStorage.getItem(RESERVATIONS_STORAGE_KEY) || "[]");
  if (reservations.length === 0)
    {
    tbody.innerHTML = `<tr><td colspan="3" class="text-center text-muted py-3">No reservations saved yet.</td></tr>`;
    return;
  }
  tbody.innerHTML = "";
  reservations.slice().reverse().forEach(res =>
    {
    let badgeClass = "bg-warning text-dark";
    if (res.status === "Approved") badgeClass = "bg-success";
    else if (res.status === "Rejected") badgeClass = "bg-danger";
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${escapeHTML(res.rollNumber)}</td>
      <td>${escapeHTML(res.bookId)} - ${escapeHTML(res.bookTitle)}</td>
      <td><span class="badge ${badgeClass}">${escapeHTML(res.status)}</span></td>
    `;
    tbody.appendChild(row);
  });
}
function handleRecordLookup(event)
{
  event.preventDefault();
  const queryRoll = document.getElementById("lookupRollInput").value.trim();
  const messageBox = document.getElementById("lookupMessage");
  const table = document.getElementById("borrowingTable");
  const tbody = document.getElementById("borrowingTableBody");
  if (!queryRoll)
    {
    messageBox.className = "alert alert-danger";
    messageBox.textContent = "Please enter a roll number to search.";
    table.classList.add("d-none");
    return;
  }
  const allRecords = JSON.parse(localStorage.getItem(RECORDS_STORAGE_KEY) || "[]");
  const studentRecords = allRecords.filter(rec => String(rec.rollNumber).trim() === queryRoll && (rec.status || "Issued") === "Issued");
  if (studentRecords.length === 0)
    {
    messageBox.className = "alert alert-warning";
    messageBox.textContent = `No borrowing records found for Roll Number: ${queryRoll}.`;
    table.classList.add("d-none");
    return;
  }
  messageBox.className = "alert alert-success";
  messageBox.textContent = `Found ${studentRecords.length} borrowing record(s) for Roll Number: ${queryRoll}.`;
  table.classList.remove("d-none");
  tbody.innerHTML = "";
  studentRecords.forEach(rec =>
    {
    const fine = calculateOverdueFine(rec.dueDate, rec.returnDate);
    const statusLabel = rec.status || "Issued";
    const statusBadge = statusLabel === "Returned" ? "bg-secondary" : (fine > 0 ? "bg-danger" : "bg-primary");
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><strong>${escapeHTML(rec.bookId)}</strong><br><small>${escapeHTML(rec.bookTitle || "")}</small></td>
      <td>${escapeHTML(rec.issueDate)}</td>
      <td>${escapeHTML(rec.dueDate)}</td>
      <td><span class="badge ${statusBadge}">${escapeHTML(statusLabel)}</span></td>
      <td class="${fine > 0 ? 'text-danger fw-bold' : ''}">Rs. ${fine}</td>
    `;
    tbody.appendChild(row);
  });
}
function calculateOverdueFine(dueDateStr, returnDateStr)
{
  if (!dueDateStr) return 0;
  const dueDate = new Date(dueDateStr);
  const compareDate = returnDateStr ? new Date(returnDateStr) : new Date();
  dueDate.setHours(0, 0, 0, 0);
  compareDate.setHours(0, 0, 0, 0);
  const diffTime = compareDate - dueDate;
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays * FINE_PER_DAY : 0;
}
function parseCSV(csvText)
{
  const lines = csvText.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = splitCSVLine(lines[0]).map(h => h.trim());
  const books = [];
  for (let i = 1; i < lines.length; i++)
    {
    if (!lines[i].trim()) continue;
    const values = splitCSVLine(lines[i]);
    const book = {};
    headers.forEach((header, idx) =>
      {
      book[header] = values[idx] ? values[idx].trim() : "";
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
    if (char === '"') inQuotes = !inQuotes;
    else if (char === "," && !inQuotes)
      {
      result.push(current);
      current = "";
    } else current += char;
  }
  result.push(current);
  return result;
}
function showFeedback(type, message)
{
  const box = document.getElementById("reservationFeedback");
  box.className = `alert alert-${type}`;
  box.textContent = message;
  box.classList.remove("d-none");
}
function escapeHTML(str)
{
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
