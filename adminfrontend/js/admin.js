// Shared admin UI behavior (no dependencies outside adminfrontend)
(function(){
  function qs(sel, root){ return (root||document).querySelector(sel); }
  function qsa(sel, root){ return (root||document).querySelectorAll(sel); }

  function initSidebarToggle(){
    var toggle = qs('.menu-toggle');
    var sidebar = qs('.sidebar');
    if (!toggle || !sidebar) return;
    toggle.addEventListener('click', function(){
      sidebar.classList.toggle('active');
      document.body.classList.toggle('sidebar-open');
    });
    document.addEventListener('click', function(e){
      if (window.innerWidth < 768 && sidebar.classList.contains('active')){
        if (!e.target.closest('.sidebar') && !e.target.closest('.menu-toggle')){
          sidebar.classList.remove('active');
          document.body.classList.remove('sidebar-open');
        }
      }
    });
  }

  function initProfileDropdown(){
    var profile = qs('.user-profile');
    if (!profile) return;
    function setOpen(open){ profile.classList.toggle('open', !!open); }
    profile.addEventListener('click', function(e){
      var link = e.target.closest('a');
      var isOpen = profile.classList.contains('open');
      var inside = !!e.target.closest('.user-dropdown');
      if (link){
        if (!isOpen){ e.preventDefault(); setOpen(true); }
        else { setOpen(false); }
        return;
      }
      if (!inside){ e.preventDefault(); setOpen(!isOpen); }
    });
    document.addEventListener('click', function(e){ if (!e.target.closest('.user-profile')) setOpen(false); });
    document.addEventListener('keydown', function(e){ if (e.key==='Escape') setOpen(false); });
  }

  function initDropdowns(){
    qsa('.dropdown').forEach(function(dd){
      var btn = dd.querySelector('.dropdown-toggle');
      if (!btn) return;
      btn.addEventListener('click', function(e){
        e.stopPropagation();
        dd.classList.toggle('open');
      });
    });
    document.addEventListener('click', function(){
      qsa('.dropdown.open').forEach(function(d){ d.classList.remove('open'); });
    });
  }

  function initSidebarSubmenus(){
    qsa('.sidebar-menu li.has-sub').forEach(function(li){
      var parentLink = li.querySelector('a.sub-parent');
      if (parentLink){
        parentLink.addEventListener('click', function(e){
          e.preventDefault(); e.stopPropagation();
          var isOpen = li.classList.contains('open');
          // close others (optional behavior similar to W3Schools sidebar)
          qsa('.sidebar-menu li.has-sub.open').forEach(function(other){ if (other!==li) other.classList.remove('open'); });
          li.classList.toggle('open', !isOpen);
        });
      }
    });
  }

  function initNavHighlight(){
    var path = location.pathname.split('/').pop().toLowerCase();
    qsa('.sidebar-menu a').forEach(function(a){
      var href = (a.getAttribute('href')||'').split('/').pop().toLowerCase();
      if (href === path) a.classList.add('active');
    });
  }

  function initRoleVisibility(){
    // Backend will set role; frontend reads from <body data-role="admin|staff">
    var role = document.body.getAttribute('data-role') || 'admin';
    qsa('[data-visible-for]').forEach(function(el){
      var vis = el.getAttribute('data-visible-for');
      var allowed = vis.split(',').map(function(s){return s.trim();});
      el.style.display = allowed.indexOf(role) >= 0 ? '' : 'none';
    });
  }

  function initForms(){
    // Normalize all forms: prevent submit, dispatch custom event
    qsa('form[data-enhanced]')?.forEach(function(f){
      f.addEventListener('submit', function(e){
        e.preventDefault();
        var ev = new CustomEvent('admin:formSubmit', { detail: new FormData(f) });
        f.dispatchEvent(ev);
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function(){
    initSidebarToggle();
    initProfileDropdown();
    initDropdowns();
    initSidebarSubmenus();
    initNavHighlight();
    initRoleVisibility();
    initForms();
  });
})();
