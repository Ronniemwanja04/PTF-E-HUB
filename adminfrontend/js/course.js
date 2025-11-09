(function(){
  // Utilities
  function $(sel, root){ return (root||document).querySelector(sel); }
  function $all(sel, root){ return (root||document).querySelectorAll(sel); }
  function create(tag, attrs){ var el = document.createElement(tag); if (attrs){ Object.keys(attrs).forEach(function(k){ if (k==='text') el.textContent = attrs[k]; else el.setAttribute(k, attrs[k]); }); } return el; }

  // Simple shell behaviors (no admin.js)
  function initShell(){
    var toggle = $('.menu-toggle'); var sidebar = $('.sidebar');
    if (toggle && sidebar){
      toggle.addEventListener('click', function(){ sidebar.classList.toggle('active'); document.body.classList.toggle('sidebar-open'); });
      document.addEventListener('click', function(e){
        if (window.innerWidth < 768 && sidebar.classList.contains('active')){
          if (!e.target.closest('.sidebar') && !e.target.closest('.menu-toggle')){
            sidebar.classList.remove('active'); document.body.classList.remove('sidebar-open');
          }
        }
      });
    }
    // Dropdowns
    $all('.dropdown').forEach(function(dd){
      var btn = dd.querySelector('.dropdown-toggle'); if (!btn) return;
      btn.addEventListener('click', function(e){ e.stopPropagation(); dd.classList.toggle('open'); });
    });
    document.addEventListener('click', function(){ $all('.dropdown.open').forEach(function(d){ d.classList.remove('open'); }); });

    // Profile dropdown
    var profile = $('.user-profile');
    if (profile){
      function setOpen(open){ profile.classList.toggle('open', !!open); }
      profile.addEventListener('click', function(e){
        var link = e.target.closest('a'); var isOpen = profile.classList.contains('open'); var inside = !!e.target.closest('.user-dropdown');
        if (link){ if (!isOpen){ e.preventDefault(); setOpen(true); } else { setOpen(false);} return; }
        if (!inside){ e.preventDefault(); setOpen(!isOpen); }
      });
      document.addEventListener('click', function(e){ if (!e.target.closest('.user-profile')) setOpen(false); });
      document.addEventListener('keydown', function(e){ if (e.key==='Escape') setOpen(false); });
    }
  }

  // Lightweight Rich Text Editor (contenteditable + simple toolbar)
  function initRTE(container){
    // container contains toolbar and editable div
    var edit = container.querySelector('[data-rte-editable]');
    container.addEventListener('click', function(e){
      var cmd = e.target.closest('[data-cmd]'); if (!cmd) return;
      var action = cmd.getAttribute('data-cmd');
      if (action === 'link'){
        var url = prompt('Enter URL'); if (!url) return;
        document.execCommand('createLink', false, url);
      } else {
        document.execCommand(action, false, null);
      }
      edit && edit.focus();
    });
    return {
      getHTML: function(){ return (edit && edit.innerHTML) || ''; },
      setHTML: function(html){ if (edit) edit.innerHTML = html || ''; }
    };
  }

  // In-memory data model
  var catalog = [
    {
      id: 1,
      title: 'Web Development Fundamentals',
      category: 'Web Development',
      duration: 8,
      description: 'Learn HTML/CSS and responsive design.',
      overview: 'Learn to build modern, responsive websites with HTML, CSS, and JavaScript.',
      studyMode: 'Online',
      pacing: 'Self-paced',
      instructor: { name: 'Dr. Sarah Johnson', email: 'sarah@example.com', phone: '+1 (555) 123-4567', about: 'Frontend Engineer with a focus on responsive design, CSS architecture, and modern JavaScript best practices.' },
      objectivesHtml: '<ul>\
        <li>Create accessible, semantic HTML structures</li>\
        <li>Style responsive layouts with Flexbox and Grid</li>\
        <li>Add interactivity with modern JavaScript</li>\
        <li>Consume APIs and manage client-side data</li>\
        <li>Deploy a production-ready website</li>\
      </ul>',
      coreConceptsHtml: '<ul>\
        <li>Semantic HTML and accessibility</li>\
        <li>CSS layout: Flexbox and Grid</li>\
        <li>Responsive design fundamentals</li>\
        <li>JavaScript syntax and DOM manipulation</li>\
        <li>Events, state, and basic component patterns</li>\
        <li>Working with REST APIs and JSON</li>\
        <li>Version control with Git</li>\
      </ul>',
      toolsHtml: '<ul>\
        <li>VS Code</li>\
        <li>Git & GitHub</li>\
        <li>Chrome DevTools</li>\
        <li>Node.js (for local tooling)</li>\
      </ul>',
      resourcesHtml: '<ul>\
        <li>MDN Web Docs</li>\
        <li>CSS-Tricks</li>\
        <li>JavaScript.info</li>\
        <li>W3C Accessibility Guidelines (WCAG)</li>\
      </ul>',
      modules: [
        { id: 1, name: 'HTML & CSS Basics', sections: [
            { id: 1, title: 'Intro Notes', type: 'text', content: { html: '<p>Welcome!</p>' } },
            { id: 2, title: 'Intro Video', type: 'video', content: { url: 'https://example.com/intro.mp4', sizeMB: 25, durationSec: 180 } }
          ],
          quiz: { questions: [ { id: 1, prompt: 'HTML stands for?', options: [ {id:1, text:'HyperText Markup Language'}, {id:2, text:'HighText Markdown Language'} ], correctOptionId: 1 } ] },
          assignment: { title: 'Build a homepage', instructionsHtml: '<p>Create a semantic layout.</p>', submission: { type: 'file' }, attachmentsAllowed: true }
        }
      ]
    },
    {
      id: 2,
      title: 'Data Science Foundations',
      category: 'Data Science',
      duration: 10,
      description: 'Python, Pandas, and basic ML.',
      overview: '',
      studyMode: 'Online',
      pacing: 'Self-paced',
      instructor: { name: 'Mary Wanjiru', email: 'mary@example.com', phone: '', about: '' },
      objectivesHtml: '',
      coreConceptsHtml: '',
      toolsHtml: '',
      resourcesHtml: '',
      modules: []
    }
  ];

  var selectedId = null;
  function getSelected(){ return catalog.find(function(c){ return c.id===selectedId; }); }
  function setSelected(id){ selectedId = id; updateView(); }
  function nextId(list){ return (list.reduce(function(mx, it){ return Math.max(mx, it.id||0); }, 0) + 1); }

  function populateCourseMenu(){
    var menu = $('#courseMenu'); if (!menu) return;
    menu.innerHTML = catalog.map(function(c){ return '<button type="button" data-pick-course="'+c.id+'">'+c.title+'</button>'; }).join('');
  }

  function renderModules(){
    var wrap = $('#modulesList'); if (!wrap) return;
    var c = getSelected(); if (!c){ wrap.innerHTML = '<div class="small">Pick a course above.</div>'; return; }
    if (!c.modules) c.modules = [];

    wrap.innerHTML = c.modules.map(function(m){
      var sectionsHTML = (m.sections||[]).map(function(s){
        var body = '';
        if (s.type==='text'){
          body = '<div class="rte" data-rte-container>\
            <div class="rte-toolbar">\
              <button type="button" class="action-btn" data-cmd="bold"><i class="fa fa-bold"></i></button>\
              <button type="button" class="action-btn" data-cmd="italic"><i class="fa fa-italic"></i></button>\
              <button type="button" class="action-btn" data-cmd="insertUnorderedList"><i class="fa fa-list-ul"></i></button>\
              <button type="button" class="action-btn" data-cmd="insertOrderedList"><i class="fa fa-list-ol"></i></button>\
              <button type="button" class="action-btn" data-cmd="link"><i class="fa fa-link"></i></button>\
            </div>\
            <div class="rte-editable" data-rte-editable contenteditable="true">'+(s.content&&s.content.html||'')+'</div>\
          </div>';
        } else if (s.type==='video'){
          body = '<div class="form-grid">\
            <div class="form-field">\
              <label class="label">Video URL</label>\
              <input class="input" type="url" data-video-url value="'+(s.content&&s.content.url||'')+'" />\
            </div>\
            <div class="form-field">\
              <label class="label">Size (MB)</label>\
              <input class="input" type="number" min="0" step="0.1" data-video-size value="'+(s.content&&s.content.sizeMB||'')+'" />\
            </div>\
            <div class="form-field">\
              <label class="label">Duration (sec)</label>\
              <input class="input" type="number" min="0" step="1" data-video-duration value="'+(s.content&&s.content.durationSec||'')+'" />\
            </div>\
          </div>';
        }
        return '<div class="section-item" data-sid="'+s.id+'">\
          <div class="section-head">\
            <span><strong>'+s.title+'</strong> <span class="badge">'+s.type+'</span></span>\
            <span class="right">\
              <button class="action-btn" data-rename-section="'+m.id+':'+s.id+'"><i class="fa fa-pen"></i></button>\
              <button class="action-btn danger" data-delete-section="'+m.id+':'+s.id+'"><i class="fa fa-trash"></i></button>\
            </span>\
          </div>\
          <div class="section-body">'+body+'</div>\
        </div>';
      }).join('');

      // Quiz builder
      var quiz = m.quiz || { questions: [] };
      var quizHTML = '<div class="quiz">\
        <div class="module-header">\
          <strong>Quiz</strong>\
          <span class="right"><button class="action-btn" data-add-question="'+m.id+'"><i class="fa fa-plus"></i> Question</button></span>\
        </div>\
        <div class="module-body">'+ (quiz.questions||[]).map(function(q){
          return '<div class="quiz-q" data-qid="'+q.id+'">\
            <div class="form-grid">\
              <div class="form-field full">\
                <label class="label">Prompt</label>\
                <input class="input" type="text" data-q-prompt value="'+(q.prompt||'')+'" />\
              </div>\
              <div class="form-field full">\
                <label class="label">Options</label>\
                <div class="options">'+(q.options||[]).map(function(op){
                  var checked = (q.correctOptionId===op.id) ? 'checked' : '';
                  return '<label class="option-item">\
                    <input type="radio" name="q'+q.id+'" data-q-correct value="'+op.id+'" '+checked+' />\
                    <input class="input" type="text" data-q-opt value="'+(op.text||'')+'" data-opt-id="'+op.id+'" />\
                    <button class="action-btn danger" type="button" data-del-opt="'+q.id+':'+op.id+'"><i class="fa fa-times"></i></button>\
                  </label>';
                }).join('')+'\
                <button class="action-btn" type="button" data-add-opt="'+q.id+'"><i class="fa fa-plus"></i> Option</button>\
                </div>\
              </div>\
              <div class="form-field full">\
                <button class="action-btn danger" type="button" data-del-question="'+q.id+'"><i class="fa fa-trash"></i> Remove Question</button>\
              </div>\
            </div>\
          </div>';
        }).join('') + '</div>\
      </div>';

      // Assignment
      var asg = m.assignment || { title: '', instructionsHtml: '', submission: { type: 'file' }, attachmentsAllowed: true };
      var assignmentHTML = '<div class="assignment">\
        <div class="module-header">\
          <strong>Assignment</strong>\
        </div>\
        <div class="module-body">\
          <div class="form-grid">\
            <div class="form-field">\
              <label class="label">Title</label>\
              <input class="input" type="text" data-asg-title value="'+(asg.title||'')+'" />\
            </div>\
            <div class="form-field">\
              <label class="label">Submission Type</label>\
              <select class="select" data-asg-subtype>\
                <option '+((asg.submission&&asg.submission.type)==='file'?'selected':'')+'>file</option>\
                <option '+((asg.submission&&asg.submission.type)==='url'?'selected':'')+'>url</option>\
                <option '+((asg.submission&&asg.submission.type)==='text'?'selected':'')+'>text</option>\
              </select>\
            </div>\
            <div class="form-field">\
              <label class="label">Attachments Allowed</label>\
              <input type="checkbox" data-asg-attach '+(asg.attachmentsAllowed?'checked':'')+' />\
            </div>\
            <div class="form-field full">\
              <label class="label">Instructions</label>\
              <div class="rte" data-rte-container>\
                <div class="rte-toolbar">\
                  <button type="button" class="action-btn" data-cmd="bold"><i class="fa fa-bold"></i></button>\
                  <button type="button" class="action-btn" data-cmd="italic"><i class="fa fa-italic"></i></button>\
                  <button type="button" class="action-btn" data-cmd="insertUnorderedList"><i class="fa fa-list-ul"></i></button>\
                  <button type="button" class="action-btn" data-cmd="insertOrderedList"><i class="fa fa-list-ol"></i></button>\
                  <button type="button" class="action-btn" data-cmd="link"><i class="fa fa-link"></i></button>\
                </div>\
                <div class="rte-editable" data-rte-editable contenteditable="true">'+(asg.instructionsHtml||'')+'</div>\
              </div>\
            </div>\
          </div>\
        </div>\
      </div>';

      return '<div class="module" data-id="'+m.id+'">\
        <div class="module-header">\
          <strong>'+m.name+'</strong>\
          <span class="right">\
            <button class="action-btn" data-add-section="'+m.id+'"><i class="fa fa-plus"></i> Section</button>\
            <button class="action-btn" data-rename-module="'+m.id+'"><i class="fa fa-pen"></i></button>\
            <button class="action-btn danger" data-delete-module="'+m.id+'"><i class="fa fa-trash"></i></button>\
          </span>\
        </div>\
        <div class="module-body">'+ (sectionsHTML || '<div class="small">No sections yet.</div>') +'</div>\
        '+ quizHTML + '\
        '+ assignmentHTML + '\
      </div>';
    }).join('');

    // Initialize RTEs for all visible containers
    $all('[data-rte-container]', wrap).forEach(function(node){ initRTE(node); });
  }

  function renderPreview(){
    var pre = $('#jsonPreview'); if (!pre) return;
    pre.textContent = JSON.stringify(getSelected()||{}, null, 2);
  }


  function updateView(){
    var c = getSelected();
    if (c){
      $('#metaTitle').value = c.title || '';
      $('#metaCategory').value = c.category || 'Web Development';
      $('#metaDuration').value = c.duration || '';
      $('#metaDesc').value = c.description || '';
      $('#metaOverview').value = c.overview || '';
      $('#metaStudyMode').value = c.studyMode || 'Online';
      $('#metaPacing').value = c.pacing || 'Self-paced';
      $('#instName').value = (c.instructor&&c.instructor.name)||'';
      $('#instEmail').value = (c.instructor&&c.instructor.email)||'';
      $('#instPhone').value = (c.instructor&&c.instructor.phone)||'';
      $('#instAbout').value = (c.instructor&&c.instructor.about)||'';
      // Load syllabus RTEs
      var objEdit = document.querySelector('[data-syllabus-obj] [data-rte-editable]');
      var coreEdit = document.querySelector('[data-syllabus-core] [data-rte-editable]');
      var toolsEdit = document.querySelector('[data-syllabus-tools] [data-rte-editable]');
      var resEdit = document.querySelector('[data-syllabus-res] [data-rte-editable]');
      if (objEdit) objEdit.innerHTML = c.objectivesHtml || '';
      if (coreEdit) coreEdit.innerHTML = c.coreConceptsHtml || '';
      if (toolsEdit) toolsEdit.innerHTML = c.toolsHtml || '';
      if (resEdit) resEdit.innerHTML = c.resourcesHtml || '';
    }
    renderModules();
    renderPreview();
  }

  document.addEventListener('DOMContentLoaded', function(){
    initShell();
    populateCourseMenu();

    if (catalog.length){ setSelected(catalog[0].id); $('#currentCourseLabel').textContent = catalog[0].title; }

    // Course menu selection
    $('#courseMenu')?.addEventListener('click', function(e){
      var btn = e.target.closest('[data-pick-course]'); if (!btn) return;
      var id = parseInt(btn.getAttribute('data-pick-course'),10); setSelected(id);
      var c = getSelected(); if (c){ $('#currentCourseLabel').textContent = c.title; }
    });

    // Search
    $('#ccSearchBtn')?.addEventListener('click', function(){
      var q = ($('#ccSearch').value||'').toLowerCase();
      var found = catalog.find(function(c){ return c.title.toLowerCase().includes(q); });
      if (found){ setSelected(found.id); $('#currentCourseLabel').textContent = found.title; }
    });

    // Modules actions
    $('#addModule')?.addEventListener('click', function(){
      var c = getSelected(); if (!c) return;
      var name = prompt('Module name'); if (!name) return;
      c.modules.push({ id: nextId(c.modules), name: name, sections: [], quiz: { questions: [] }, assignment: { title:'', instructionsHtml:'', submission:{type:'file'}, attachmentsAllowed:true } });
      renderModules(); renderPreview();
    });

    $('#modulesList')?.addEventListener('click', function(e){
      var c = getSelected(); if (!c) return;
      var addSec = e.target.closest('[data-add-section]');
      var renM = e.target.closest('[data-rename-module]');
      var delM = e.target.closest('[data-delete-module]');
      var renS = e.target.closest('[data-rename-section]');
      var delS = e.target.closest('[data-delete-section]');
      var addQ = e.target.closest('[data-add-question]');
      var delQ = e.target.closest('[data-del-question]');
      var addOpt = e.target.closest('[data-add-opt]');
      var delOpt = e.target.closest('[data-del-opt]');

      if (addSec){
        var mid = parseInt(addSec.getAttribute('data-add-section'),10);
        var m = c.modules.find(function(x){return x.id===mid}); if (!m) return;
        var st = prompt('Section title'); if (!st) return;
        var type = prompt('Type (text|video)','text'); if (!type || (['text','video'].indexOf(type)===-1)) return alert('Invalid type');
        var content = (type==='text') ? { html: '<p></p>' } : { url:'', sizeMB:'', durationSec:'' };
        m.sections.push({ id: nextId(m.sections), title: st, type: type, content: content });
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
        c.modules = c.modules.filter(function(x){return x.id!==mid3}); renderModules(); renderPreview();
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
      if (addQ){
        var mid4 = parseInt(addQ.getAttribute('data-add-question'),10);
        var m5 = c.modules.find(function(x){return x.id===mid4}); if (!m5) return;
        var q = { id: nextId(m5.quiz.questions||[]), prompt: '', options: [ {id:1, text:''}, {id:2, text:''} ], correctOptionId: 1 };
        m5.quiz = m5.quiz || { questions: [] }; m5.quiz.questions.push(q);
        renderModules(); renderPreview();
      }
      if (delQ){
        // handled via inline button on render; keep for completeness
      }
      if (addOpt){
        var qid = parseInt(addOpt.getAttribute('data-add-opt'),10);
        var m6 = c.modules.find(function(mm){ return (mm.quiz && (mm.quiz.questions||[]).some(function(qq){ return qq.id===qid; })); });
        if (!m6) return;
        var q2 = m6.quiz.questions.find(function(qq){ return qq.id===qid; }); if (!q2) return;
        var nid = nextId(q2.options||[]);
        (q2.options||[]).push({ id: nid, text: '' });
        renderModules(); renderPreview();
      }
      if (delOpt){
        var ids = delOpt.getAttribute('data-del-opt').split(':');
        var qid2 = parseInt(ids[0],10); var oid = parseInt(ids[1],10);
        var m7 = c.modules.find(function(mm){ return (mm.quiz && (mm.quiz.questions||[]).some(function(qq){ return qq.id===qid2; })); });
        if (!m7) return;
        var q3 = m7.quiz.questions.find(function(qq){ return qq.id===qid2; }); if (!q3) return;
        q3.options = (q3.options||[]).filter(function(o){ return o.id!==oid; });
        if (q3.correctOptionId === oid) q3.correctOptionId = (q3.options[0] && q3.options[0].id) || null;
        renderModules(); renderPreview();
      }
    });

    // Input changes within modules
    $('#modulesList')?.addEventListener('input', function(e){
      var c = getSelected(); if (!c) return;
      var target = e.target;

      // Quiz prompt
      if (target.matches('[data-q-prompt]')){
        var qNode = target.closest('.quiz-q'); if (!qNode) return; var qid = parseInt(qNode.getAttribute('data-qid'),10);
        c.modules.forEach(function(m){ (m.quiz&&m.quiz.questions||[]).forEach(function(q){ if (q.id===qid) q.prompt = target.value; }); });
        renderPreview();
      }
      // Quiz option text
      if (target.matches('[data-q-opt]')){
        var qNode2 = target.closest('.quiz-q'); if (!qNode2) return; var qid2 = parseInt(qNode2.getAttribute('data-qid'),10);
        var oid = parseInt(target.getAttribute('data-opt-id'),10);
        c.modules.forEach(function(m){ (m.quiz&&m.quiz.questions||[]).forEach(function(q){ if (q.id===qid2){ var op = (q.options||[]).find(function(o){ return o.id===oid; }); if (op) op.text = target.value; } }); });
        renderPreview();
      }
      // Quiz correct answer
      if (target.matches('[data-q-correct]')){
        var qNode3 = target.closest('.quiz-q'); if (!qNode3) return; var qid3 = parseInt(qNode3.getAttribute('data-qid'),10);
        var val = parseInt(target.value,10);
        c.modules.forEach(function(m){ (m.quiz&&m.quiz.questions||[]).forEach(function(q){ if (q.id===qid3) q.correctOptionId = val; }); });
        renderPreview();
      }
      // Assignment
      if (target.matches('[data-asg-title]') || target.matches('[data-asg-subtype]') || target.matches('[data-asg-attach]')){
        var mnode = target.closest('.module'); if (!mnode) return; var mid = parseInt(mnode.getAttribute('data-id'),10);
        var m = c.modules.find(function(x){return x.id===mid}); if (!m) return;
        m.assignment = m.assignment || { title:'', instructionsHtml:'', submission:{type:'file'}, attachmentsAllowed:true };
        if (target.matches('[data-asg-title]')) m.assignment.title = target.value;
        if (target.matches('[data-asg-subtype]')) m.assignment.submission = { type: target.value };
        if (target.matches('[data-asg-attach]')) m.assignment.attachmentsAllowed = target.checked;
        renderPreview();
      }
      // Video fields
      if (target.matches('[data-video-url], [data-video-size], [data-video-duration]')){
        var sItem = target.closest('.section-item'); if (!sItem) return; var sid = parseInt(sItem.getAttribute('data-sid'),10);
        c.modules.forEach(function(m){ (m.sections||[]).forEach(function(s){ if (s.id===sid){ s.content = s.content||{}; if (target.matches('[data-video-url]')) s.content.url = target.value; if (target.matches('[data-video-size]')) s.content.sizeMB = parseFloat(target.value||''); if (target.matches('[data-video-duration]')) s.content.durationSec = parseInt(target.value||'0',10) || 0; } }); });
        renderPreview();
      }
    });

    // Handle RTE blur to persist HTML (both section text and assignment instructions)
    $('#modulesList')?.addEventListener('focusout', function(e){
      var edit = e.target.closest('[data-rte-editable]'); if (!edit) return;
      var c = getSelected(); if (!c) return;
      // Section text
      var sItem = e.target.closest('.section-item');
      if (sItem){ var sid = parseInt(sItem.getAttribute('data-sid'),10);
        c.modules.forEach(function(m){ (m.sections||[]).forEach(function(s){ if (s.id===sid && s.type==='text'){ s.content = s.content||{}; s.content.html = edit.innerHTML; } }); });
      }
      // Assignment instructions
      var mnode = e.target.closest('.module');
      if (mnode && !sItem){ var mid = parseInt(mnode.getAttribute('data-id'),10); var m = c.modules.find(function(x){return x.id===mid}); if (m){ m.assignment = m.assignment||{}; m.assignment.instructionsHtml = edit.innerHTML; } }
      renderPreview();
    });

    // Export JSON
    $('#exportJSON')?.addEventListener('click', function(){
      var c = getSelected();
      var blob = new Blob([JSON.stringify(c||{}, null, 2)], { type:'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a'); a.href = url; a.download = (c? (c.title.replace(/\s+/g,'-').toLowerCase()) : 'course') + '.json';
      a.click(); URL.revokeObjectURL(url);
    });
  });
})();
