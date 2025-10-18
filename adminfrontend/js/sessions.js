(function(){
  var items = [
    { id:1, title:'Flexbox & Grid', course:'web', date:'2025-10-04', time:'09:00' },
    { id:2, title:'Pandas 101', course:'data', date:'2025-10-05', time:'11:00' }
  ];
  function render(list){
    var ul = document.getElementById('sessionList'); if (!ul) return;
    ul.innerHTML = list.map(function(s){
      return '<li>'
        + '<div><strong>'+s.title+'</strong> • <span class="badge">'+s.course+'</span> • '+s.date+' '+s.time+'</div>'
        + '<div class="row-actions">'
        +   '<button class="action-btn" data-edit="'+s.id+'"><i class="fa fa-pen"></i> Edit</button>'
        +   '<button class="action-btn danger" data-delete="'+s.id+'"><i class="fa fa-trash"></i> Delete</button>'
        + '</div>'
        + '</li>';
    }).join('');
  }
  function filter(course){ if (course==='all') return items; return items.filter(function(i){return i.course===course}); }
  document.addEventListener('DOMContentLoaded', function(){
    render(items);
    document.querySelectorAll('[data-filter]')?.forEach(function(btn){
      btn.addEventListener('click', function(){ render(filter(this.getAttribute('data-filter'))); });
    });
    var form = document.getElementById('sessionForm');
    form?.addEventListener('admin:formSubmit', function(){
      var id = document.getElementById('sessionId').value;
      var obj = { id: id?parseInt(id,10):(Math.max.apply(null, items.map(function(s){return s.id;}))+1), title: document.getElementById('sessionTitle').value, course: document.getElementById('sessionCourse').value, date: document.getElementById('sessionDate').value, time: document.getElementById('sessionTime').value };
      if (id){ var i = items.findIndex(function(x){return x.id===parseInt(id,10)}); if (i>=0) items[i]=obj; } else { items.push(obj); }
      render(items); form.reset(); document.getElementById('sessionId').value='';
    });
    document.getElementById('sessionList')?.addEventListener('click', function(e){
      var edit = e.target.closest('[data-edit]'); var del = e.target.closest('[data-delete]');
      if (edit){ var id = parseInt(edit.getAttribute('data-edit'),10); var s = items.find(function(x){return x.id===id}); if (s){ document.getElementById('sessionId').value=s.id; document.getElementById('sessionTitle').value=s.title; document.getElementById('sessionCourse').value=s.course; document.getElementById('sessionDate').value=s.date; document.getElementById('sessionTime').value=s.time; document.getElementById('sessionForm').scrollIntoView({behavior:'smooth'});} }
      if (del){ items = items.filter(function(x){return x.id!==parseInt(del.getAttribute('data-delete'),10)}); render(items); }
    });
  });
})();
