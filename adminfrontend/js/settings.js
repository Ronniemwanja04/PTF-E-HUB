(function(){
  function applyTheme(p, a){
    var r = document.documentElement;
    r.style.setProperty('--primary', p);
    r.style.setProperty('--accent', a);
  }
  document.addEventListener('DOMContentLoaded', function(){
    document.getElementById('brandForm')?.addEventListener('admin:formSubmit', function(){
      var p = document.getElementById('brandPrimary').value; var a = document.getElementById('brandAccent').value; applyTheme(p,a);
      alert('Branding applied (runtime only). For persistence, store in backend.');
    });
    document.getElementById('rolesForm')?.addEventListener('admin:formSubmit', function(){
      var role = document.getElementById('defaultRole').value; var pages = document.getElementById('pageAccess').value; console.log('Role default:', role, 'Access:', pages);
      alert('Roles & Access saved (placeholder). Backend should persist and enforce.');
    });
  });
})();
