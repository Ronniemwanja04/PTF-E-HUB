(function(){
  document.addEventListener('DOMContentLoaded', function(){
    // Placeholder data; replace via backend-rendered values when available
    var metrics = { users: 128, courses: 12, sessions: 36 };
    var elU = document.getElementById('usersCount'); if (elU) elU.textContent = metrics.users;
    var elC = document.getElementById('coursesCount'); if (elC) elC.textContent = metrics.courses;
    var elS = document.getElementById('sessionsCount'); if (elS) elS.textContent = metrics.sessions;

    // Learners Stats (admin dashboard)
    var statTotal = document.getElementById('statTotalLearners');
    var statActive = document.getElementById('statActiveWeek');
    var statNew = document.getElementById('statNewEnroll');
    var statAvg = document.getElementById('statAvgCompletion');
    if (statTotal) statTotal.textContent = String(metrics.users);
    if (statActive) statActive.textContent = String(Math.floor(metrics.users * 0.33));
    if (statNew) statNew.textContent = String(8);
    if (statAvg) statAvg.textContent = '63%';

    var activity = [
      { type:'users', icon:'fa-user-plus', text:'New user registered: john.doe@example.com' },
      { type:'courses', icon:'fa-book', text:'Course published: Graphic Design Basics' },
      { type:'sessions', icon:'fa-calendar', text:'Session scheduled: Web Dev Bootcamp • Mon 09:00' }
    ];
    var list = document.getElementById('activityList');
    if (list){
      list.innerHTML = activity.map(function(a){
        return '<div class="activity" data-type="'+a.type+'">'
          + '<div class="icon"><i class="fa '+a.icon+'"></i></div>'
          + '<div>'+a.text+'</div>'
          + '</div>';
      }).join('');
      var filterBtn = document.querySelector('[data-filter]');
      document.querySelectorAll('.dropdown-menu [data-filter]')?.forEach(function(btn){
        btn.addEventListener('click', function(){
          var t = this.getAttribute('data-filter');
          document.querySelectorAll('#activityList .activity').forEach(function(it){
            it.style.display = (t==='all' || it.getAttribute('data-type')===t) ? '' : 'none';
          });
        });
      });
    }
  });
})();
