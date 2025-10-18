(function(){
  // In-memory model for a single selected course (would be backend-managed)
  var catalog = [
    {
      id: 1,
      title: 'Web Development Fundamentals',
      category: 'Web Development',
      duration: 8,
      description: 'Learn HTML/CSS and responsive design.',
      instructor: { name: 'Dr. Sarah Johnson', email: 'sarah@example.com' },
      modules: [
        { id: 1, name: 'HTML & CSS Basics', sections: [ { id: 1, title: 'Introduction' }, { id: 2, title: 'Module Notes' } ] }
      ],
      notesHtml: '<p>Welcome to the course notes.</p>',
      links: ['https://developer.mozilla.org', 'https://css-tricks.com'],
      assignments: [ { id: 1, title: 'Build a homepage', description: 'Semantic HTML + CSS layout' } ]
    },
    {
      id: 2,
      title: 'Data Science Foundations',
      category: 'Data Science',
      duration: 10,
      description: 'Python, Pandas, and basic ML.',
      instructor: { name: 'Mary Wanjiru', email: 'mary@example.com' },
      modules: [],
      notesHtml: '', links: [], assignments: []
    }
  ];

  var selectedId = null;

  function $(sel, root){ return (root||document).querySelector(sel); }
  function $all(sel, root){ return (root||document).querySelectorAll(sel); }

  function getSelected(){ return catalog.find(function(c){ return c.id===selectedId; }); }
  function setSelected(id){ selectedId = id; updateView(); }

  function populateCourseMenu(){
    var menu = $('#courseMenu'); if (!menu) return;
    menu.innerHTML = catalog.map(function(c){
      var a = document.createElement('button'); a.textContent = c.title; a.type='button';
      a.addEventListener('click', function(){ setSelected(c.id); $('#currentCourseLabel').textContent = c.title; });
      return a.outerHTML;
    }).join('');
  }

  function renderModules(){
    var wrap = $('#modulesList'); if (!wrap) return;
    var course = getSelected(); if (!course){ wrap.innerHTML = '<div class="small">Pick a course above.</div>'; return; }
    wrap.innerHTML = course.modules.map(function(m){
      return '<div class="module" data-id="'+m.id+'">'
        + '<div class="module-header">'
        +   '<strong>'+m.name+'</strong>'
        +   '<span class="right">'
        +     '<button class="action-btn" data-add-section="'+m.id+'"><i class="fa fa-plus"></i> Section</button>'
        +     '<button class="action-btn" data-rename-module="'+m.id+'"><i class="fa fa-pen"></i></button>'
        +     '<button class="action-btn danger" data-delete-module="'+m.id+'"><i class="fa fa-trash"></i></button>'
        +   '</span>'
        + '</div>'
        + '<div class="module-body">'
        +   (m.sections.length? m.sections.map(function(s){
              return '<div class="section-item" data-sid="'+s.id+'">'
                + '<span>'+s.title+'</span>'
                + '<span class="right">'
                +   '<button class="action-btn" data-rename-section="'+m.id+':'+s.id+'"><i class="fa fa-pen"></i></button>'
                +   '<button class="action-btn danger" data-delete-section="'+m.id+':'+s.id+'"><i class="fa fa-trash"></i></button>'
                + '</span>'
                + '</div>';
            }).join('') : '<div class="small">No sections yet.</div>')
        + '</div>'
        + '</div>';
    }).join('');
  }

  function renderAssignments(){
    var wrap = $('#assignmentsList'); if (!wrap) return;
    var course = getSelected(); if (!course){ wrap.innerHTML = '<div class="small">Pick a course above.</div>'; return; }
    wrap.innerHTML = (course.assignments||[]).map(function(a){
      return '<div class="module" data-aid="'+a.id+'">'
        + '<div class="module-header">'
        +   '<strong>'+a.title+'</strong>'
        +   '<span class="right">'
        +     '<button class="action-btn" data-edit-assignment="'+a.id+'"><i class="fa fa-pen"></i></button>'
        +     '<button class="action-btn danger" data-delete-assignment="'+a.id+'"><i class="fa fa-trash"></i></button>'
        +   '</span>'
        + '</div>'
        + '<div class="module-body small">'+(a.description||'')+'</div>'
        + '</div>';
    }).join('') || '<div class="small">No assignments yet.</div>';
  }

  function renderPreview(){
    var pre = $('#jsonPreview'); if (!pre) return;
    var course = getSelected(); pre.textContent = JSON.stringify(course||{}, null, 2);
  }

  function updateView(){
    var c = getSelected();
    if (c){
      $('#metaTitle').value = c.title || '';
      $('#metaCategory').value = c.category || 'Web Development';
      $('#metaDuration').value = c.duration || '';
      $('#metaDesc').value = c.description || '';
      $('#instName').value = (c.instructor&&c.instructor.name)||'';
      $('#instEmail').value = (c.instructor&&c.instructor.email)||'';
    }
    renderModules();
    renderAssignments();
    renderPreview();
  }

  function nextId(list){ return (list.reduce(function(mx, it){ return Math.max(mx, it.id||0); }, 0) + 1); }

  document.addEventListener('DOMContentLoaded', function(){
    populateCourseMenu();

    // Pick first course by default
    if (catalog.length){ setSelected(catalog[0].id); $('#currentCourseLabel').textContent = catalog[0].title; }

    // Save metadata
    $('#metaForm')?.addEventListener('admin:formSubmit', function(){
      var c = getSelected(); if (!c) return;
      c.title = $('#metaTitle').value;
      c.category = $('#metaCategory').value;
      c.duration = parseInt($('#metaDuration').value||'0',10) || 0;
      c.description = $('#metaDesc').value;
      c.instructor = { name: $('#instName').value, email: $('#instEmail').value };
      renderPreview();
      alert('Metadata saved (placeholder).');
    });

    // Modules
    $('#addModule')?.addEventListener('click', function(){
      var c = getSelected(); if (!c) return;
      var name = prompt('Module name'); if (!name) return;
      c.modules.push({ id: nextId(c.modules), name: name, sections: [] });
      renderModules(); renderPreview();
    });

    $('#modulesList')?.addEventListener('click', function(e){
      var add = e.target.closest('[data-add-section]');
      var renM = e.target.closest('[data-rename-module]');
      var delM = e.target.closest('[data-delete-module]');
      var renS = e.target.closest('[data-rename-section]');
      var delS = e.target.closest('[data-delete-section]');
      var c = getSelected(); if (!c) return;

      if (add){
        var mid = parseInt(add.getAttribute('data-add-section'),10);
        var m = c.modules.find(function(x){return x.id===mid}); if (!m) return;
        var st = prompt('Section title'); if (!st) return;
        m.sections.push({ id: nextId(m.sections), title: st });
        renderModules(); renderPreview();
      }
      if (renM){
        var mid2 = parseInt(renM.getAttribute('data-rename-module'),10);
        var m2 = c.modules.find(function(x){return x.id===mid2}); if (!m2) return;
        var nn = prompt('New module name', m2.name); if (!nn) return;
        m2.name = nn; renderModules(); renderPreview();
      }
      if (delM){
        var mid3 = parseInt(delM.getAttribute('data-delete-module'),10);
        c.modules = c.modules.filter(function(x){return x.id!==mid3});
        renderModules(); renderPreview();
      }
      if (renS){
        var parts = renS.getAttribute('data-rename-section').split(':');
        var m3 = c.modules.find(function(x){return x.id===parseInt(parts[0],10)}); if (!m3) return;
        var s3 = m3.sections.find(function(x){return x.id===parseInt(parts[1],10)}); if (!s3) return;
        var ns = prompt('New section title', s3.title); if (!ns) return;
        s3.title = ns; renderModules(); renderPreview();
      }
      if (delS){
        var parts2 = delS.getAttribute('data-delete-section').split(':');
        var m4 = c.modules.find(function(x){return x.id===parseInt(parts2[0],10)}); if (!m4) return;
        m4.sections = m4.sections.filter(function(x){return x.id!==parseInt(parts2[1],10)});
        renderModules(); renderPreview();
      }
    });

    // Notes & Links
    $('#notesForm')?.addEventListener('admin:formSubmit', function(){
      var c = getSelected(); if (!c) return;
      c.notesHtml = $('#notesText').value;
      c.links = ($('#linksText').value||'').split('\n').map(function(s){return s.trim();}).filter(Boolean);
      renderPreview(); alert('Notes & Links saved (placeholder).');
    });

    // Assignments
    $('#addAssignment')?.addEventListener('click', function(){
      var c = getSelected(); if (!c) return;
      var t = prompt('Assignment title'); if (!t) return;
      var d = prompt('Assignment description');
      c.assignments.push({ id: nextId(c.assignments), title: t, description: d||'' });
      renderAssignments(); renderPreview();
    });
    $('#assignmentsList')?.addEventListener('click', function(e){
      var edit = e.target.closest('[data-edit-assignment]');
      var del = e.target.closest('[data-delete-assignment]');
      var c = getSelected(); if (!c) return;
      if (edit){
        var id = parseInt(edit.getAttribute('data-edit-assignment'),10);
        var a = c.assignments.find(function(x){return x.id===id}); if (!a) return;
        var nt = prompt('Title', a.title); if (!nt) return;
        var nd = prompt('Description', a.description||'');
        a.title = nt; a.description = nd||''; renderAssignments(); renderPreview();
      }
      if (del){
        var idd = parseInt(del.getAttribute('data-delete-assignment'),10);
        c.assignments = c.assignments.filter(function(x){return x.id!==idd});
        renderAssignments(); renderPreview();
      }
    });

    // Export JSON (placeholder)
    $('#exportJSON')?.addEventListener('click', function(){
      var c = getSelected();
      var blob = new Blob([JSON.stringify(c||{}, null, 2)], { type:'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a'); a.href = url; a.download = (c? (c.title.replace(/\s+/g,'-').toLowerCase()) : 'course') + '.json';
      a.click(); URL.revokeObjectURL(url);
    });

    // Search
    $('#ccSearchBtn')?.addEventListener('click', function(){
      var q = ($('#ccSearch').value||'').toLowerCase();
      var found = catalog.find(function(c){ return c.title.toLowerCase().includes(q); });
      if (found){ setSelected(found.id); $('#currentCourseLabel').textContent = found.title; }
    });
  });
})();
