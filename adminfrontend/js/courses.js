(function(){
  var items = [
    { id:1, title:'Web Development Fundamentals', category:'Web Development', status:'published' },
    { id:2, title:'Data Science Foundations', category:'Data Science', status:'draft' },
    { id:3, title:'Graphic Design Basics', category:'Graphic Design', status:'published' }
  ];

  function render(list){
    var tbody = document.querySelector('#coursesTable tbody');
    if (!tbody) return;
    tbody.innerHTML = list.map(function(c){
      return '<tr>'
        + '<td>'+c.title+'</td>'
        + '<td>'+c.category+'</td>'
        + '<td><span class="badge">'+c.status+'</span></td>'
        + '<td class="right"><div class="row-actions">'
        +   '<button class="action-btn" data-edit="'+c.id+'"><i class="fa fa-pen"></i> Edit</button>'
        +   '<button class="action-btn danger" data-delete="'+c.id+'"><i class="fa fa-trash"></i> Delete</button>'
        + '</div></td>'
        + '</tr>';
    }).join('');
  }

  function filter(status){ if (status==='all') return items; return items.filter(function(i){ return i.status===status; }); }

  document.addEventListener('DOMContentLoaded', function(){
    render(items);

    document.querySelectorAll('[data-status]')?.forEach(function(btn){
      btn.addEventListener('click', function(){ render(filter(this.getAttribute('data-status'))); });
    });

    var form = document.getElementById('courseForm');
    form?.addEventListener('admin:formSubmit', function(){
      var id = document.getElementById('courseId').value;
      var obj = {
        id: id ? parseInt(id,10) : (Math.max.apply(null, items.map(function(c){return c.id;})) + 1),
        title: document.getElementById('courseTitle').value,
        category: document.getElementById('courseCategory').value,
        status: document.getElementById('courseStatus').value
      };
      if (id){
        var i = items.findIndex(function(x){return x.id===parseInt(id,10)});
        if (i>=0) items[i] = obj;
      } else { items.push(obj); }
      render(items);
      form.reset();
      document.getElementById('courseId').value='';
    });

    document.getElementById('coursesTable')?.addEventListener('click', function(e){
      var edit = e.target.closest('[data-edit]');
      var del = e.target.closest('[data-delete]');
      if (edit){
        var id = parseInt(edit.getAttribute('data-edit'),10);
        var c = items.find(function(x){return x.id===id});
        if (c){
          document.getElementById('courseId').value = c.id;
          document.getElementById('courseTitle').value = c.title;
          document.getElementById('courseCategory').value = c.category;
          document.getElementById('courseStatus').value = c.status;
          document.getElementById('courseForm').scrollIntoView({ behavior:'smooth' });
        }
      }
      if (del){ items = items.filter(function(x){return x.id!==parseInt(del.getAttribute('data-delete'),10)}); render(items); }
    });

    document.getElementById('courseSearchBtn')?.addEventListener('click', function(){
      var q = (document.getElementById('courseSearch').value||'').toLowerCase();
      render(items.filter(function(c){ return c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q); }));
    });
  });
})();
