
const BOOKS_STORAGE_KEY = "libtrack_books";
const ISSUED_STORAGE_KEY = "libtrack_borrowing_records";

async function loadBooks() {
    try {
        let books = JSON.parse(localStorage.getItem(BOOKS_STORAGE_KEY));

        // Load the CSV database if no saved book data exists
        if (!books) {
            const response = await fetch("data/LibTrack_Books.csv");

            if (!response.ok) { throw new Error("Unable to load book database."); }

            const csvText = await response.text();
            const rows = csvText.trim().split(/\r?\n/);
            const headers = splitCSVLine(rows[0]).map(header => header.trim());

            books = rows.slice(1).filter(row => row.trim()).map(row => {
                const values = splitCSVLine(row);
                const book = {};

                headers.forEach((header, index) => { book[header] = (values[index] || "").trim(); });
                return book;
            });

            localStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(books));
        }

        const totalBooks = books.length;
        const availableBooks = books.filter( book => book["Availability Status"] === "Available" ).length;
        const issuedBooks = books.filter( book => book["Availability Status"] === "Issued" ).length;
        const borrowingRecords = JSON.parse( localStorage.getItem(ISSUED_STORAGE_KEY) ) || [];
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const overdueBooks = borrowingRecords.filter(record => {
            if (record.status !== "Issued" || !record.dueDate) 
            {
                return false;
            }

            const dueDate = new Date(record.dueDate);
            dueDate.setHours(0, 0, 0, 0);
            return !isNaN(dueDate.getTime()) && dueDate < today; }).length;

        document.getElementById("totalBooks").innerText = totalBooks;
        document.getElementById("availableBooks").innerText = availableBooks;
        document.getElementById("issuedBooks").innerText = issuedBooks;
        document.getElementById("overdueBooks").innerText = overdueBooks;
    } 
    catch (error) { console.error("Error loading dashboard statistics:", error); }
}
loadBooks();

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
