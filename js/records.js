const ISSUED_KEY = "libtrack_borrowing_records";
const BOOKS_KEY = "libtrack_books";

let issuedList = JSON.parse(localStorage.getItem(ISSUED_KEY)) || [];
let bookList = JSON.parse(localStorage.getItem(BOOKS_KEY)) || [];

function getFine(dueDate, returnDate) {
    const due = new Date(dueDate);
    const returned = returnDate ? new Date(returnDate) : new Date();
    const daysLate = Math.floor((returned - due) / (1000 * 60 * 60 * 24));
    return daysLate > 0 ? daysLate * 50 : 0; }

function renderRecords() {
    let html = "";
    let returnedCount = 0;
    let fineTotal = 0;

    issuedList.forEach((record, index) => {
        const fine = getFine(record.dueDate, record.returnDate);
        const overdue = record.status === "Issued" && fine > 0;
        if (record.status === "Returned") {
            returnedCount++;
        }
        fineTotal += fine;

        html += `<tr class="${overdue ? "table-danger" : ""}">
                <td>${record.studentName || "-"}</td><td>${record.rollNumber || "-"}</td><td>${record.bookTitle || "-"}</td><td>${record.issueDate || "-"}</td><td>${record.dueDate || "-"}</td><td>${record.returnDate || "-"}</td><td>Rs. ${fine}</td><td>${record.status || "-"}</td>
                <td class="hide-print"> ${ record.status === "Issued" ? `<button class="btn btn-success btn-sm" onclick="markReturn(${index})">Return</button>`: "Done" } </td> </tr>
        `; });

    document.getElementById("recordsBody").innerHTML = html || '<tr><td colspan="9">No records yet. Issue a book from Admin Desk first.</td></tr>';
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
    const book = bookList.find( item => item["Book ID"] === record.bookId );
    if (book) { book["Availability Status"] = "Available"; }
    localStorage.setItem(ISSUED_KEY, JSON.stringify(issuedList));
    localStorage.setItem(BOOKS_KEY, JSON.stringify(bookList));
    alert("Book returned! Fine = Rs. " + getFine(record.dueDate, today));
    renderRecords();
}

function downloadCSV() {
    let csv = "Student,Roll Number,Book,Issue Date,Due Date,Return Date,Fine,Status\n";

    issuedList.forEach(record => {
        const values = [ record.studentName || "", record.rollNumber || "", record.bookTitle || "", record.issueDate || "", record.dueDate || "", record.returnDate || "-", getFine(record.dueDate, record.returnDate), record.status || "" ];
        csv += values.map(value => `"${String(value).replace(/"/g, '""')}"` ).join(",") + "\n";
    });

    const link = document.createElement("a");
    link.href = URL.createObjectURL( new Blob([csv], { type: "text/csv" }) );
    link.download = "libtrack_records.csv";
    link.click();
    URL.revokeObjectURL(link.href);
}
renderRecords();
