
// Home Page Statistics

async function loadBooks() {
    try {
        let books = JSON.parse(localStorage.getItem("libtrack_books"));

        // Load the CSV on the first visit
        if (!Array.isArray(books)) {
            const response = await fetch("data/LibTrack_Books.csv");

            if (!response.ok) {
                throw new Error("Unable to load the book CSV file.");
            }

            const data = await response.text();
            const rows = data.trim().split(/\r?\n/);

            const headers = rows[0].split(",").map(h => h.trim());

            books = rows.slice(1).map(row => {
                const values = row.split(",");
                const book = {};

                headers.forEach((header, index) => {
                    book[header] = (values[index] || "").trim();
                });

                return book;
            });

            localStorage.setItem("libtrack_books", JSON.stringify(books));
        }

        const totalBooks = books.length;

        const availableBooks = books.filter(
            book => book["Availability Status"] === "Available"
        ).length;

        const issuedBooks = books.filter(
            book => book["Availability Status"] === "Issued"
        ).length;

        // Calculate overdue books
        let borrowingRecords = [];

        try {
            borrowingRecords = JSON.parse(
                localStorage.getItem("libtrack_borrowing_records") || "[]"
            );

            if (!Array.isArray(borrowingRecords)) {
                borrowingRecords = [];
            }
        } catch {
            borrowingRecords = [];
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const overdueBooks = borrowingRecords.filter(record => {
            if (
                (record.status || "Issued") !== "Issued" ||
                !record.dueDate
            ) {
                return false;
            }

            const dueDate = new Date(record.dueDate);
            dueDate.setHours(0, 0, 0, 0);

            return !isNaN(dueDate.getTime()) && dueDate < today;
        }).length;

        // Update dashboard
        document.getElementById("totalBooks").innerText = totalBooks;
        document.getElementById("availableBooks").innerText = availableBooks;
        document.getElementById("issuedBooks").innerText = issuedBooks;
        document.getElementById("overdueBooks").innerText = overdueBooks;

    } catch (error) {
        console.error("Dashboard loading error:", error);
    }
}

// Load statistics when the page opens
loadBooks();
