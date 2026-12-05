// Home Page Statistics

function loadBooks() {
    fetch("data/LibTrack_Books.csv")
        .then(response => response.text())
        .then(data => {

            // Read all rows from the CSV file
            let rows = data.trim().split(/\r?\n/);

            let totalBooks = 0;
            let availableBooks = 0;
            let issuedBooks = 0;
            let overdueBooks = 0;

            // Skip the heading row
            for (let i = 1; i < rows.length; i++) {
                let book = rows[i].split(",");

                // Availability Status is the 7th column
                let status = book[6].trim();

                totalBooks++;

                if (status === "Available") {
                    availableBooks++;
                }

                if (status === "Issued") {
                    issuedBooks++;
                }
            }

            // Calculate overdue books from borrowing records
            let borrowingRecords = JSON.parse(
                localStorage.getItem("libtrack_borrowing_records")
            ) || [];

            let today = new Date();
            today.setHours(0, 0, 0, 0);

            overdueBooks = borrowingRecords.filter(record => {
                if (
                    (record.status || "Issued") !== "Issued" ||
                    !record.dueDate
                ) {
                    return false;
                }

                let dueDate = new Date(record.dueDate);
                dueDate.setHours(0, 0, 0, 0);

                return !isNaN(dueDate.getTime()) && dueDate < today;
            }).length;

            // Display book statistics
            document.getElementById("totalBooks").innerText = totalBooks;
            document.getElementById("availableBooks").innerText = availableBooks;
            document.getElementById("issuedBooks").innerText = issuedBooks;
            document.getElementById("overdueBooks").innerText = overdueBooks;

        })
        .catch(error => {
            console.log("Error loading book data:", error);
        });
}

// Load statistics when the page opens
loadBooks();
