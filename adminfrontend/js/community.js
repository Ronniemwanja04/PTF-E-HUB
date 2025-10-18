(function(){
  var announcements = [ { id:1, text:'Welcome to the new term!' } ];
  var reports = [ { id:1, post:'Help needed with Module 1', reason:'Spam links' } ];
  var groups = [ { id:1, name:'Web Dev Cohort A', desc:'All students enrolled in Web Dev Fundamentals' } ];

  function renderAnnouncements(){
    var ul = document.getElementById('announceList');
    if (ul){ ul.innerHTML = announcements.map(function(a){ return '<li class="announce">'+a.text+'</li>'; }).join(''); }
  }
  function renderReports(){
    var tbody = document.querySelector('#reportTable tbody');
    if (tbody){ tbody.innerHTML = reports.map(function(r){ return '<tr><td>'+r.post+'</td><td>'+r.reason+'</td><td class="right"><div class="row-actions"><button class="action-btn" data-dismiss="'+r.id+'">Dismiss</button><button class="action-btn danger" data-remove="'+r.id+'">Remove</button></div></td></tr>'; }).join(''); }
  }
  function renderGroups(){
    var tbody = document.querySelector('#groupsTable tbody');
    if (tbody){ tbody.innerHTML = groups.map(function(g){ return '<tr>'
      + '<td>'+g.name+'</td>'
      + '<td>'+g.desc+'</td>'
      + '<td class="right"><div class="row-actions">'
      +   '<button class="action-btn" data-manage="'+g.id+'"><i class="fa fa-gear"></i> Manage</button>'
      +   '<button class="action-btn danger" data-delete="'+g.id+'"><i class="fa fa-trash"></i> Delete</button>'
      + '</div></td>'
      + '</tr>'; }).join(''); }
  }
  function render(){
    renderAnnouncements();
    renderReports();
    renderGroups();
  }

  document.addEventListener('DOMContentLoaded', function(){
    render();

    // Announcements
    document.getElementById('openAnnounce')?.addEventListener('click', function(){
      var text = prompt('Announcement text'); if (!text) return;
      announcements.unshift({ id:Date.now(), text:text }); renderAnnouncements();
    });
    document.getElementById('commSearchBtn')?.addEventListener('click', function(){
      var q=(document.getElementById('commSearch').value||'').toLowerCase();
      var ul=document.getElementById('announceList'); if (ul){ ul.querySelectorAll('li').forEach(function(li){ li.style.display = li.textContent.toLowerCase().includes(q)?'':'none'; }); }
    });

    // Reports
    document.getElementById('reportTable')?.addEventListener('click', function(e){
      var d=e.target.closest('[data-dismiss]'); var r=e.target.closest('[data-remove]');
      if (d){ var id=parseInt(d.getAttribute('data-dismiss'),10); reports=reports.filter(function(x){return x.id!==id}); renderReports(); }
      if (r){ var idr=parseInt(r.getAttribute('data-remove'),10); reports=reports.filter(function(x){return x.id!==idr}); renderReports(); }
    });

    // Groups
    document.getElementById('openCreateGroup')?.addEventListener('click', function(){
      var name = prompt('Group name'); if (!name) return;
      var desc = prompt('Group description') || '';
      groups.push({ id: Date.now(), name: name, desc: desc });
      renderGroups();
    });
    document.getElementById('groupsTable')?.addEventListener('click', function(e){
      var del = e.target.closest('[data-delete]'); var man = e.target.closest('[data-manage]');
      if (del){ var id = parseInt(del.getAttribute('data-delete'),10); groups = groups.filter(function(g){return g.id!==id}); renderGroups(); }
      if (man){ var gid = parseInt(man.getAttribute('data-manage'),10); var g = groups.find(function(x){return x.id===gid}); if (g){ alert('Manage group: '+g.name+' (placeholder)'); } }
    });
  });
})();
