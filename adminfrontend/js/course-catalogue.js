(function(){
  function $(sel, root){ return (root||document).querySelector(sel); }
  function $all(sel, root){ return (root||document).querySelectorAll(sel); }

  var catalog = [
    { id:1, title:'Web Development Fundamentals', category:'Web Development', duration:8, instructor:{name:'Dr. Sarah Johnson'} },
    { id:2, title:'Data Science Foundations', category:'Data Science', duration:10, instructor:{name:'Mary Wanjiru'} }
  ];

  function renderList(list){
    var tbody = $('#catalogueList'); if (!tbody) return;
    tbody.innerHTML = (list||catalog).map(function(c){
      return '<tr data-id="'+c.id+'">\
        <td>'+c.title+'</td>\
        <td>'+c.category+'</td>\
        <td>'+c.duration+' weeks</td>\
        <td>'+(c.instructor&&c.instructor.name||'-')+'</td>\
        <td>'+(c.status||'-')+'</td>\
        <td>'+(c.enrolledLearners||0)+'</td>\
      </tr>';
    }).join('');
  }

  document.addEventListener('DOMContentLoaded', function(){
    renderList(catalog);

    $('#searchBtn')?.addEventListener('click', function(){
      var q = ($('#search').value||'').toLowerCase();
      var filtered = catalog.filter(function(c){ return c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q); });
      renderList(filtered);
    });


  });
})();
