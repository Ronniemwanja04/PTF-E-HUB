(function(){
  var rows = [
    { id:1, student:'Jane Doe', assignment:'Module 2 Assignment', status:'pending' },
    { id:2, student:'John Smith', assignment:'Module 1 Project', status:'graded' }
  ];
  function render(list){
    var tbody = document.querySelector('#subsTable tbody'); if (!tbody) return;
    tbody.innerHTML = list.map(function(s){
      return '<tr>'
        + '<td>'+s.student+'</td>'
        + '<td>'+s.assignment+'</td>'
        + '<td><span class="badge">'+s.status+'</span></td>'
        + '<td class="right"><div class="row-actions">'
        +   '<button class="action-btn" data-grade="'+s.id+'"><i class="fa fa-marker"></i> Grade</button>'
        +   '<button class="action-btn danger" data-delete="'+s.id+'"><i class="fa fa-trash"></i> Remove</button>'
        + '</div></td>'
        + '</tr>';
    }).join('');
  }
  function filter(state){ if (state==='all') return rows; return rows.filter(function(r){return r.status===state}); }
  document.addEventListener('DOMContentLoaded', function(){
    render(rows);
    document.querySelectorAll('[data-state]')?.forEach(function(btn){ btn.addEventListener('click', function(){ render(filter(this.getAttribute('data-state'))); }); });
    document.getElementById('subsTable')?.addEventListener('click', function(e){
      var grade = e.target.closest('[data-grade]'); var del = e.target.closest('[data-delete]');
      if (grade){
        var id = parseInt(grade.getAttribute('data-grade'),10); var s = rows.find(function(x){return x.id===id});
        if (s){ document.getElementById('gradeStudent').value=s.student; document.getElementById('gradeAssignment').value=s.assignment; document.getElementById('gradeScore').focus(); document.getElementById('gradeForm').classList.add('grade-ready'); }
      }
      if (del){ rows = rows.filter(function(x){return x.id!==parseInt(del.getAttribute('data-delete'),10)}); render(rows); }
    });
    document.getElementById('gradeForm')?.addEventListener('admin:formSubmit', function(){ alert('Grade saved'); this.reset(); this.classList.remove('grade-ready'); });
    document.getElementById('subSearchBtn')?.addEventListener('click', function(){ var q=(document.getElementById('subSearch').value||'').toLowerCase(); render(rows.filter(function(r){return r.student.toLowerCase().includes(q) || r.assignment.toLowerCase().includes(q);})); });
  });
})();
