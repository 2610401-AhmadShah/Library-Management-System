<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>LibTrack | Admin Desk</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <link rel="stylesheet" href="style.css">
</head>
<body>

<div class="top-bar">
  <div class="container d-flex justify-content-between align-items-center">
    <div><b>LibTrack</b> <span style="font-size:13px; opacity:.8;">Digital Library</span></div>
    <div>
      <a href="index.html">Home</a>
      <a href="admin-desk.html" class="active">Admin Desk</a>
      <a href="records.html">Records</a>
    </div>
  </div>
</div>

<div class="container mt-4">
  <h3>Welcome, Admin</h3>
  <p style="color:#666;">Yahan se books manage karein, requests approve karein aur books issue karein.</p>

  <div class="my-card">
    <h5>Add New Book</h5>
    <div class="row g-2">
      <div class="col-md-3"><input id="bookTitle" class="form-control" placeholder="Book Title *"></div>
      <div class="col-md-3"><input id="bookAuthor" class="form-control" placeholder="Author Name *"></div>
      <div class="col-md-2"><input id="bookIsbn" class="form-control" placeholder="ISBN"></div>
      <div class="col-md-2">
      <select id="bookCategory" class="form-select">
        <option value="">Select Category *</option>
        <option value="Cybersecurity">Cybersecurity</option>
        <option value="Database">Database</option>
        <option value="General">General</option>
        <option value="Networking">Networking</option>
        <option value="Office Tools">Office Tools</option>
        <option value="Programming">Programming</option>
      </select>
</div>

<div class="col-md-2"><input id="bookShelf" class="form-control" placeholder="Shelf Location *"></div>

      <div class="col-md-2"><button class="btn btn-success w-100" onclick="addNewBook()">Add Book</button></div>
    </div>
    <small class="text-muted">* wale fields zaroori hain. Duplicate ISBN add nahi hoga.</small>
  </div>

  <div class="my-card">
    <div class="d-flex justify-content-between">
      <h5>All Books - <span id="totalBooks">0</span></h5>
      <input id="searchInput" onkeyup="filterBooks()" class="form-control search-box" placeholder="Search book...">
    </div>
    <table class="table">
      <thead class="table-light"><tr><th>Book ID</th><th>Title</th><th>Author</th><th>ISBN</th><th>Availability Status</th><th>Action</th></tr></thead>
      <tbody id="booksBody"></tbody>
    </table>
  </div>

  <div class="my-card">
    <h5>Reservation Requests</h5>
    <table class="table">
      <thead class="table-light"><tr><th>Student</th><th>Book</th><th>Status</th><th>Action</th></tr></thead>
      <tbody id="reqBody"></tbody>
    </table>
  </div>

  <div class="my-card">
    <h5>Issue Book to Student</h5>
    <div class="row g-2">
      <div class="col-md-3"><input id="stdName" class="form-control" placeholder="Student Name"></div>
      <div class="col-md-2"><input id="stdRoll" class="form-control" placeholder="Roll Number"></div>
      <div class="col-md-3"><select id="bookSelect" class="form-select"></select></div>
      <div class="col-md-3"><input id="dueDateInput" type="date" class="form-control"></div>
      <div class="col-md-3"><button class="btn btn-primary w-100" onclick="issueThisBook()">Issue Book</button></div>
    </div>
  </div>
</div>

<div class="my-footer">LibTrack - Made by Bilawal | Admin Desk Module | AICT Project</div>

<script src="admin-desk.js" defer></script>
</body>
</html>
