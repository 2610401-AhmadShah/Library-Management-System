# LibTrack – Digital Library Management System

LibTrack is a responsive, web-based Digital Library Management System developed as a semester project for **CS181L – Application of Information & Communication Technologies Lab**.

The system helps organize library book records and borrowing transactions. It allows students to search the book catalog, check availability, submit reservation requests, and view borrowing records. Library attendants can manage books, process reservations, issue and return books, and monitor overdue fines.

The project uses Microsoft Excel for organizing the initial library dataset and a website built with HTML, CSS, Bootstrap, and JavaScript.

**Live Website:** https://2610401-ahmadshah.github.io/Library-Management-System/

**GitHub Repository:** https://github.com/2610401-AhmadShah/Library-Management-System

---

## Project Objectives

- Organize library book records in a structured digital format.
- Make book searching and availability checking easier.
- Provide students with a reservation and borrowing-record facility.
- Help library attendants manage books and borrowing transactions.
- Automatically identify overdue books and calculate fines.
- Demonstrate the integration of Microsoft Excel, CSV data, and web technologies.

## Technologies Used

| Technology | Purpose |
|---|---|
| Microsoft Excel | Organizing and maintaining the book dataset |
| CSV | Transferring book records from Excel to the website |
| HTML5 | Creating website pages and forms |
| CSS3 | Styling and layout |
| Bootstrap 5 | Responsive design and UI components |
| JavaScript | Search, filtering, validation, and library operations |
| localStorage | Saving demo data in the browser |
| Git & GitHub | Version control and collaboration |
| GitHub Pages | Hosting the live website |

## Website Pages

LibTrack contains five main pages:

### 1. Home
- Welcome section and library overview.
- Summary cards showing total, available, issued, and overdue books.
- Live statistics based on the available library and borrowing records.

### 2. Book Catalog
- Displays the library's book collection.
- Search books by title or author.
- Filter books by category and availability status.
- Shows book details, including Book ID, ISBN, title, author, category, shelf location, and availability.

### 3. Student Portal
- Allows students to submit book reservation requests.
- Validates submitted information.
- Allows students to look up borrowing records using their university roll number.

### 4. Admin Desk
- Provides library management features for the attendant.
- Add and remove book records.
- View reservation requests.
- Approve or reject reservations.
- Issue available books to students.

### 5. Issued Records
- Displays borrowing and return transactions.
- Tracks due dates and return status.
- Calculates overdue fines at **Rs. 50 per overdue day**.
- Supports CSV export and print-friendly reports.

## Dataset and Data Storage

The initial library dataset contains **60 fictional book records**. Each record includes:

- Book ID
- ISBN
- Title
- Author
- Category
- Shelf Location
- Availability Status

The dataset is organized in Microsoft Excel and exported as a CSV file for use on the website.

JavaScript `localStorage` is used to save demo changes such as book updates, reservation requests, and borrowing transactions.

**Important:** Since the website is hosted on GitHub Pages and does not use a shared backend database, localStorage data is stored separately in each browser. Changes made on one computer or browser do not automatically appear on another.

## Project Structure

```text
Library-Management-System/
│
├── index.html
├── catalog.html
├── student-portal.html
├── admin-desk.html
├── records.html
│
├── css/
│   └── style.css
│
├── js/
│   ├── app.js
│   ├── catalog.js
│   ├── student-portal.js
│   ├── admin-desk.js
│   └── records.js
│
├── data/
│   └── LibTrack_Books.csv
│   └── LibTrack_Book_Database.xlsx
└── README.md
```

## Team Responsibilities

The project was divided into three modules:

- **Member 1 – Library Data, Records & Home Page:** Prepared the Excel dataset, organized and exported the book records, and developed the Home page and live statistics.
- **Member 2 – Book Catalog & Student Portal:** Developed the catalog, search and filtering features, reservation form, and student borrowing lookup.
- **Member 3 – Admin Desk & Issued Records:** Developed book management, reservation processing, issuing and returning, overdue fine calculations, CSV export, and print functionality.

## How to Run the Project

1. Open the live website: https://2610401-ahmadshah.github.io/Library-Management-System/
2. Navigate through the five pages using the navigation bar.
3. Search and filter books in the Book Catalog.
4. Try the reservation and student lookup features in the Student Portal.
5. Explore the book and transaction management features in the Admin Desk and Issued Records pages.

You can also download or clone the GitHub repository and open `index.html` in a web browser. For local testing, use a local development server if browser restrictions prevent the CSV file from loading.

## Testing

The project was tested for:

- Loading all 60 book records.
- Home page statistics.
- Book search and category/status filters.
- Student reservation and borrowing lookup.
- Admin book management and reservation processing.
- Issuing and returning books.
- Overdue fine calculations.
- CSV export and printing.
- CSV parsing, including values containing quoted commas.

## Project Limitations

- The project uses browser-based localStorage rather than a centralized database.
- Data changes are not automatically synchronized between different devices or browsers.
- The website is intended as an academic demonstration system and uses fictional records.

## Academic Information

**Course:** CS181L – Application of Information & Communication Technologies Lab  
**Project:** LibTrack – Digital Library Management System  
**Deployment:** GitHub Pages
