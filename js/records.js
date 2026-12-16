const BOOKS_STORAGE_KEY = "libtrack_books";
const RECORDS_STORAGE_KEY = "libtrack_borrowing_records";

let issuedList = [];
let bookList = [];

function readStoredArray(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : []; 
  } 
  catch {return []; }
}

function saveData() {
  localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(issuedList));
  localStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(bookList)); }

function getFine(dueDate, endDate) 
{
  if (!dueDate) return 0;
  const due = new Date(dueDate + "T00:00:00");
  const end = new Date((endDate || new Date().toISOString().slice(0, 10)) + "T00:00:00");
  if (isNaN(due.getTime()) || isNaN(end.getTime())) return 0;
  const daysLate = Math.floor((end - due) / 86400000);
  return Math.max(0, daysLate) * 50;
}

function escapeHTML(value) { return String(value ?? "").replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]); }

function renderRecords() {
  let html = "";
  let returnedCount = 0;
  let fineTotal = 0;

  issuedList.forEach((record, index) => {
    const isReturned = record.status === "Returned";
    const fine = getFine(record.dueDate, isReturned ? record.returnDate : "");
    const overdue = !isReturned && fine > 0;
    if (isReturned) returnedCount++;
    fineTotal += fine;

    html += `<tr class="${overdue ? "table-danger" : ""}"> <td>${escapeHTML(record.studentName)}</td> <td>${escapeHTML(record.rollNumber)}</td> <td>${escapeHTML(record.bookTitle)}</td> 
        <td>${escapeHTML(record.issueDate)}</td> <td>${escapeHTML(record.dueDate)}</td> <td>${escapeHTML(record.returnDate || "-")}</td> <td>Rs. ${fine}</td> <td>${escapeHTML(record.status)}</td>
        <td class="hide-print"> ${!isReturned ? `<button class="btn btn-success btn-sm" onclick="markReturn(${index})">Return</button>` : "Done"} </td> </tr>`;
  });

  document.getElementById("recordsBody").innerHTML = html || '<tr><td colspan="9">No records yet. Issue a book from the Admin Desk first.</td></tr>';
  document.getElementById("cIssued").innerText = issuedList.filter(record => record.status === "Issued").length;
  document.getElementById("cReturned").innerText = returnedCount;
  document.getElementById("cFine").innerText = "Rs. " + fineTotal;
}

function markReturn(index) {
  const record = issuedList[index];
  if (!record || record.status !== "Issued") return;
  const today = new Date().toISOString().slice(0, 10);
  record.returnDate = today;
  record.status = "Returned";
  const book = bookList.find(item => item["Book ID"] === record.bookId);
  if (book) { book["Availability Status"] = "Available"; }
  saveData();
  alert("Book returned successfully. Fine: Rs. " + getFine(record.dueDate, today));
  renderRecords();
}

function downloadCSV() {
  const headers = [ "Student Name", "Roll Number", "Book ID", "Book Title", "Issue Date", "Due Date", "Return Date", "Fine", "Status" ];
  const rows = issuedList.map(record => [ record.studentName, record.rollNumber, record.bookId, record.bookTitle, record.issueDate, record.dueDate, record.returnDate || "", getFine(record.dueDate, record.status === "Returned" ? record.returnDate : ""), record.status ]);
  const csvValue = value => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const csv = [headers, ...rows]
    .map(row => row.map(csvValue).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "libtrack_records.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function initializeRecords() {
  issuedList = readStoredArray(RECORDS_STORAGE_KEY);
  bookList = readStoredArray(BOOKS_STORAGE_KEY);
  renderRecords();
}
document.addEventListener("DOMContentLoaded", initializeRecords);
