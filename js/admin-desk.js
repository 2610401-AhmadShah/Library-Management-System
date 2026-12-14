const CSV_FILE_PATH = "data/LibTrack_Books.csv";
const BOOKS_STORAGE_KEY = "libtrack_books";

let allBooks = [];
let allRequests = JSON.parse(localStorage.getItem('libtrack_reservations')) || [];
let allIssued = JSON.parse(localStorage.getItem('libtrack_borrowing_records')) || [];

document.addEventListener("DOMContentLoaded", async () => {
const savedBooks = localStorage.getItem(BOOKS_STORAGE_KEY);

  if (savedBooks) 
  {
    allBooks = JSON.parse(savedBooks);
  } 
  else 
  {
  try {
    const response = await fetch(CSV_FILE_PATH);
    if (!response.ok) throw new Error("Could not load book database.");

    const csvText = await response.text();
    const lines = csvText.trim().split(/\r?\n/);
    const headers = lines[0].split(",").map(h => h.trim());
    
      allBooks = lines.slice(1).filter(line => line.trim()).map(line => {
        const values = line.split(",");
        const book = {};
        headers.forEach((header, index) => { book[header] = (values[index] || "").trim(); });
        return book; 
      });
    
      localStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(allBooks)); } 
      catch (error) { alert("Unable to load books: " + error.message); }
  }
    renderBooks();
    renderRequests();
});
  
  function saveData(){
    localStorage.setItem('libtrack_books', JSON.stringify(allBooks));
    localStorage.setItem('libtrack_reservations', JSON.stringify(allRequests));
    localStorage.setItem('libtrack_borrowing_records', JSON.stringify(allIssued));
    renderBooks();
    renderRequests();
  }

  function renderBooks(){
    let rows = '';
    let options = '';

    allBooks.forEach((b, index) => {
      let status = b["Availability Status"];

      rows += `<tr> <td>${b["Book ID"]}</td> <td>${b["Title"]}</td> <td>${b["Author"]}</td> <td>${b["ISBN"]}</td> <td>${status}</td>
               <td> <button class="btn btn-danger btn-sm" onclick="deleteBook(${index})">Remove</button> </td> </tr> `;
      if (status === "Available") 
      {
        options += `<option value="${index}">${b["Title"]}</option>`;
      }
    });

    document.getElementById('booksBody').innerHTML = rows || '<tr><td colspan="6">No books found</td></tr>';
    document.getElementById('bookSelect').innerHTML = options || '<option value="">No available books</option>';
    document.getElementById('totalBooks').innerText = allBooks.length;
  }

  function filterBooks(){
    let word = document.getElementById('searchInput').value.toLowerCase();
    let rows = document.querySelectorAll('#booksBody tr');
    rows.forEach(r => { r.style.display = r.innerText.toLowerCase().includes(word) ? '' : 'none'; });
  }

  function addNewBook(){
    let title = document.getElementById('bookTitle').value.trim();
    let author = document.getElementById('bookAuthor').value.trim();
    let isbn = document.getElementById('bookIsbn').value.trim();
    let category = document.getElementById('bookCategory').value;
    let shelf = document.getElementById('bookShelf').value.trim();

    if (!title || !author || !category || !shelf) { alert('Please fill all required fields.'); return; }
    if (isbn && allBooks.some(b => b["ISBN"] === isbn)) { alert('A book with this ISBN already exists!'); return; }

    let highestNumber = allBooks.reduce((highest, book) => {
    let match = String(book["Book ID"] || "").match(/^BK(\d+)$/i); 
    return match ? Math.max(highest, Number(match[1])) : highest;
    }, 0);

    let newBook = { "Book ID": "BK" + String(highestNumber + 1).padStart(3, "0"), "ISBN": isbn, "Title": title, "Author": author, "Category": category, "Shelf Location": shelf, "Availability Status": "Available" };
    allBooks.push(newBook);
    saveData();

    alert('Book added successfully!');
    document.getElementById('bookTitle').value = '';
    document.getElementById('bookAuthor').value = '';
    document.getElementById('bookIsbn').value = '';
    document.getElementById('bookCategory').value = '';
    document.getElementById('bookShelf').value = '';
  }

  function deleteBook(i) {
      const book = allBooks[i];

      if (!book) return;

      const isIssued = book["Availability Status"] === "Issued";
      const hasActiveRecord = allIssued.some(record => record.bookId === book["Book ID"] && (record.status || "Issued") === "Issued" );
      const hasPendingReservation = allRequests.some(request => request.bookId === book["Book ID"] && request.status === "Pending" );

      if (isIssued || hasActiveRecord) { alert("This book cannot be removed because it is currently issued."); return; }
      if (hasPendingReservation) { alert("This book cannot be removed because it has a pending reservation."); return; }
      if (confirm("Are you sure you want to remove this book?")) { allBooks.splice(i, 1); saveData(); }
  }

  function renderRequests() {
    let html = '';

    allRequests.forEach((r, i) => { html += ` <tr><td>${r.studentName || '—'}</td><td>${r.bookTitle || '—'}</td><td>${r.status || 'Pending'}</td>
            <td><button class="btn btn-success btn-sm" onclick="updateRequest(${i}, 'Approved')"> Approve </button>
            <button class="btn btn-danger btn-sm" onclick="updateRequest(${i}, 'Rejected')"> Reject </td></tr>`;
    });
    document.getElementById('reqBody').innerHTML = html || '<tr><td colspan="4">No requests yet.</td></tr>';
  }

  function updateRequest(i, status) { allRequests[i].status = status; saveData(); }

  function issueThisBook() {
    let studentName = document.getElementById('stdName').value.trim();
    let rollNumber = document.getElementById('stdRoll').value.trim();
    let bookIndex = Number(document.getElementById('bookSelect').value);
    let dueDate = document.getElementById('dueDateInput').value;

    if (!studentName || !rollNumber || !dueDate) { alert('Enter the student name, roll number, and due date.'); return; }

    let book = allBooks[bookIndex];

    if (!book) { alert('Please select a valid book.'); return; }
    if (book["Availability Status"] !== "Available") { alert('This book is not currently available.'); return; }

    let today = new Date();
    today.setHours(0, 0, 0, 0);

    let selectedDueDate = new Date(dueDate + "T00:00:00");
    if (isNaN(selectedDueDate.getTime()) || selectedDueDate < today) { alert('Please select a valid due date that is today or later.'); return; }
    let issueDate = [ today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0') ].join('-');

    book["Availability Status"] = "Issued";
    allIssued.push({ studentName: studentName, rollNumber: rollNumber, bookId: book["Book ID"], bookTitle: book["Title"], issueDate: issueDate, dueDate: dueDate, returnDate: "", status: "Issued" });
    saveData();

    alert('Book issued successfully to ' + studentName);
    document.getElementById('stdName').value = '';
    document.getElementById('stdRoll').value = '';
    document.getElementById('dueDateInput').value = '';
  }
