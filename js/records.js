let issuedList = JSON.parse(localStorage.getItem('libtrack_issued')) || [];
  let bookList = JSON.parse(localStorage.getItem('libtrack_books')) || [];

  function getFine(dueDate, returnDate){
    let due = new Date(dueDate);
    let ret = returnDate ? new Date(returnDate) : new Date();
    let daysLate = Math.floor((ret - due) / (1000*60*60*24));
    if(daysLate <= 0) return 0;
    return daysLate * 50;
  }

  function renderRecords(){
    let html = '';
    let retCount = 0, fineTotal = 0;

    issuedList.forEach((r, i) => {
    let fine = getFine(r.dueDate, r.returnDate);
    let overdue = r.status === 'Issued' && fine > 0;

      if(r.status === 'Returned'){ retCount++; }
      fineTotal += fine;
      html += `<tr class="${overdue ? 'table-danger' : ''}">
        <td>${r.student}</td> <td>${r.rollNumber || '-'}</td> <td>${r.book}</td> <td>${r.issueDate}</td> <td>${r.dueDate}</td> <td>${r.returnDate || '-'}</td> <td>Rs. ${fine}</td> <td>${r.status}</td> 
        <td class="hide-print"> ${r.status === 'Issued' ? `<button class="btn btn-success btn-sm" onclick="markReturn(${i})">Return</button>` : 'Done'} </td>
      </tr>`; });

    document.getElementById('recordsBody').innerHTML = html || '<tr><td colspan="9">No records yet. Pehle Admin Desk se book issue karein.</td></tr>';
    document.getElementById('cIssued').innerText = issuedList.filter(r => r.status === 'Issued').length;
    document.getElementById('cReturned').innerText = retCount;
    document.getElementById('cFine').innerText = 'Rs. ' + fineTotal;
  }

  function markReturn(i){
    let today = new Date().toISOString().slice(0,10);
    issuedList[i].returnDate = today;
    issuedList[i].status = 'Returned';
    let found = bookList.find(b => b.id === issuedList[i].bookId);
    if(found) found.copies++;
    localStorage.setItem('libtrack_issued', JSON.stringify(issuedList));
    localStorage.setItem('libtrack_books', JSON.stringify(bookList));
    alert('Returned! Fine = Rs. ' + getFine(issuedList[i].dueDate, today));
    renderRecords();
  }

  function addSampleData(){
    issuedList.push({student:'Ali Khan', book:'Clean Code', issueDate:'2026-12-01', dueDate:'2026-12-05', returnDate:'', status:'Issued'});
    issuedList.push({student:'Sara Ahmed', book:'Python Crash Course', issueDate:'2026-11-25', dueDate:'2026-11-30', returnDate:'2026-12-02', status:'Returned'});
    localStorage.setItem('libtrack_issued', JSON.stringify(issuedList));
    renderRecords();
  }

  function downloadCSV(){
    let csv = 'Student,Book,Issue Date,Due Date,Return Date,Fine,Status\n';
    issuedList.forEach(r => {
      csv += `${r.student},${r.book},${r.issueDate},${r.dueDate},${r.returnDate || '-'},${getFine(r.dueDate, r.returnDate)},${r.status}\n`;
    });
    let a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], {type:'text/csv'}));
    a.download = 'libtrack_records.csv';
    a.click();
  }

  renderRecords();
