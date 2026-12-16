const CSV_FILE_PATH = "data/LibTrack_Books.csv";
const BOOKS_STORAGE_KEY = "libtrack_books";
const REQUESTS_STORAGE_KEY = "libtrack_reservations";
const RECORDS_STORAGE_KEY = "libtrack_borrowing_records";

let allBooks = [];
let allRequests = [];
let allIssued = [];

function readStoredArray(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : []; } 
  catch { return []; }
}

function parseCSV(text) {
    const lines = text.trim().split(/\r?\n/);
    if (lines.length < 2) return [];
    const headers = splitCSVLine(lines.shift()).map(header => header.trim());
    return lines
        .filter(line => line.trim())
        .map(line => {
            const values = splitCSVLine(line);
            const book = {};
            headers.forEach((header, index) => { book[header] = (values[index] || "").trim(); });
            return book; });
}

function splitCSVLine(line) {
    const result = [];
    let current = "";
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];

        if (char === '"') 
        {
            if (inQuotes && line[i + 1] === '"') 
            {
                current += '"';
                i++;
            } 
            else 
            {
                inQuotes = !inQuotes;
            }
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

async function loadBooks() { const storedBooks = readStoredArray(BOOKS_STORAGE_KEY);

  if (storedBooks.length > 0) 
  { allBooks = storedBooks; } 
  else 
  {
    try {
      const response = await fetch(CSV_FILE_PATH);
      if (!response.ok) 
      { throw new Error("Could not load the book CSV file."); }
      const csvText = await response.text();
      allBooks = parseCSV(csvText);
      localStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(allBooks));
    } 
    catch (error) 
    {
      console.error(error);
      alert("Books could not be loaded. Check that data/LibTrack_Books.csv exists and run the page using Live Server.");
      allBooks = []; } } }

function saveData() {
  localStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(allBooks));
  localStorage.setItem(REQUESTS_STORAGE_KEY, JSON.stringify(allRequests));
  localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(allIssued));
  renderBooks();
  renderRequests();
}

function renderBooks() {
  let rows = "";
  let options = "";
  allBooks.forEach((book, index) => { const status = book["Availability Status"] || "Available";
    rows += ` <tr> <td>${book["Book ID"] || ""}</td><td>${book["Title"] || ""}</td><td>${book["Author"] || ""}</td><td>${book["ISBN"] || ""}</td><td>${status}</td><td>
          <button class="btn btn-danger btn-sm" onclick="deleteBook(${index})">Remove</button> </td> </tr>`;
    if (status === "Available") 
    { options += `<option value="${index}">${book["Title"]}</option>`; }
  });
  document.getElementById("booksBody").innerHTML = rows || '<tr><td colspan="6">No books found</td></tr>';
  document.getElementById("bookSelect").innerHTML = '<option value="">Select an available book</option>' + (options || "");
  document.getElementById("totalBooks").innerText = allBooks.length;
}
function filterBooks() 
{
  const word = document.getElementById("searchInput").value.toLowerCase();
  const rows = document.querySelectorAll("#booksBody tr");
  rows.forEach(row => { row.style.display = row.innerText.toLowerCase().includes(word) ? "" : "none";});
}
function addNewBook() {
  const title = document.getElementById("bookTitle").value.trim();
  const author = document.getElementById("bookAuthor").value.trim();
  const isbn = document.getElementById("bookIsbn").value.trim();
  const category = document.getElementById("bookCategory").value;
  const shelf = document.getElementById("bookShelf").value.trim();
  if (!title || !author || !category || !shelf) 
  { alert("Please fill all required fields."); return; }
  if (isbn && allBooks.some(book => book["ISBN"] === isbn)) 
  { alert("A book with this ISBN already exists!"); return; }
  const highestNumber = allBooks.reduce((highest, book) => {
    const match = String(book["Book ID"] || "").match(/^BK(\d+)$/i);
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 0);
  const newBook = { "Book ID": "BK" + String(highestNumber + 1).padStart(3, "0"), "ISBN": isbn, "Title": title, "Author": author, "Category": category, "Shelf Location": shelf, "Availability Status": "Available" };
  allBooks.push(newBook);
  saveData();
  alert("Book added successfully!");
  document.getElementById("bookTitle").value = "";
  document.getElementById("bookAuthor").value = "";
  document.getElementById("bookIsbn").value = "";
  document.getElementById("bookCategory").value = "";
  document.getElementById("bookShelf").value = "";
}
function deleteBook(index) {
  const book = allBooks[index];
  if (!book) return;
  const isIssued = book["Availability Status"] === "Issued";
  const hasActiveRecord = allIssued.some(record => record.bookId === book["Book ID"] && (record.status || "Issued") === "Issued" );
  const hasPendingReservation = allRequests.some(request => request.bookId === book["Book ID"] && request.status === "Pending" );
  if (isIssued || hasActiveRecord) 
  { alert("This book cannot be removed because it is currently issued."); return; }
  if (hasPendingReservation) 
  { alert("This book cannot be removed because it has a pending reservation."); return; }
  if (confirm("Are you sure you want to remove this book?")) 
  { allBooks.splice(index, 1); saveData(); }
}
function renderRequests() 
{
  let html = "";
  allRequests.forEach((request, index) => { html += `<tr> <td>${request.studentName || "—"}</td> <td>${request.bookTitle || "—"}</td> <td>${request.status || "Pending"}</td> <td>
          <button class="btn btn-success btn-sm" onclick="updateRequest(${index}, 'Approved')">Approve</button> <button class="btn btn-danger btn-sm" onclick="updateRequest(${index}, 'Rejected')">Reject</button> </td> </tr>`; });
  document.getElementById("reqBody").innerHTML = html || '<tr><td colspan="4">No requests yet.</td></tr>'; }
function updateRequest(index, status){
  if (!allRequests[index]) return;
  allRequests[index].status = status;
  saveData();
}
function issueThisBook() {
  const studentName = document.getElementById("stdName").value.trim();
  const rollNumber = document.getElementById("stdRoll").value.trim();
  const selectedValue = document.getElementById("bookSelect").value;
  const dueDate = document.getElementById("dueDateInput").value;
  if (!studentName || !rollNumber || !dueDate || selectedValue === "") 
  { alert("Enter the student name, roll number, select a book, and choose a due date."); return; }
  const book = allBooks[Number(selectedValue)];
  if (!book || book["Availability Status"] !== "Available") 
  { alert("Please select an available book."); return; }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const selectedDueDate = new Date(dueDate + "T00:00:00");
  if (isNaN(selectedDueDate.getTime()) || selectedDueDate < today) 
  { alert("Please select a valid due date that is today or later."); return; }
  const issueDate = [ today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"), String(today.getDate()).padStart(2, "0") ].join("-");
  book["Availability Status"] = "Issued";
  allIssued.push({ studentName, rollNumber, bookId: book["Book ID"], bookTitle: book["Title"], issueDate, dueDate, returnDate: "", status: "Issued" });
  saveData();
  alert("Book issued successfully to " + studentName);
  document.getElementById("stdName").value = "";
  document.getElementById("stdRoll").value = "";
  document.getElementById("dueDateInput").value = "";
}
async function initializeAdminDesk() {
  allRequests = readStoredArray(REQUESTS_STORAGE_KEY);
  allIssued = readStoredArray(RECORDS_STORAGE_KEY);
  await loadBooks();
  renderBooks();
  renderRequests();
}
document.addEventListener("DOMContentLoaded", initializeAdminDesk);
