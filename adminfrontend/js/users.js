(function(){
  var data = [
    { id:1, name:'Ian Githinji', email:'ian@example.com', gender:'male', EnrolledDate:'2025-01-15', EnrolledCourses:['None'], role:'admin', status:'active' },
    { id:2, name:'Sarah Johnson', email:'sarah@example.com', gender:'female', EnrolledDate:'2025-02-20', EnrolledCourses:['None'], role:'staff', status:'active' },
    { id:3, name:'Michael Kimani', email:'michael@example.com', gender:'male', EnrolledDate:'2025-03-10', EnrolledCourses:['Web Dev', 'Data Science'], role:'student', status:'inactive' },
    { id:4, name:'Aisha Mwangi', email:'aisha@example.com', gender:'female', EnrolledDate:'2026-04-05', EnrolledCourses:['None'], role:'student', status:'inactive' },
    { id:5, name:'David Otieno', email:'david@example.com', gender:'male', EnrolledDate:'2027-05-01', EnrolledCourses:['None'], role:'student', status:'inactive' }
  ];

  // Simple payments store using localStorage per user (by email)
  var PAY_PFX = 'pt_admin_pay_'; // paid
  var DUE_PFX = 'pt_admin_due_'; // due
  function payKey(email){ return PAY_PFX + (email||'').toLowerCase(); }
  function dueKey(email){ return DUE_PFX + (email||'').toLowerCase(); }
  function getPaid(email){ return Number(localStorage.getItem(payKey(email))||'0'); }
  function getDue(email){ return Number(localStorage.getItem(dueKey(email))||'0'); }
  function setPaid(email, amount){ localStorage.setItem(payKey(email), String(amount)); }
  function setDue(email, amount){ localStorage.setItem(dueKey(email), String(amount)); }
  function formatKES(amount){ return 'KES ' + Number(amount).toLocaleString('en-KE'); }

  function renderRows(rows){
    var tbody = document.querySelector('#usersTable tbody');
    if (!tbody) return;
    tbody.innerHTML = rows.map(function(u){
      return '<tr>'
        + '<td>'+u.name+'</td>'
        + '<td>'+u.email+'</td>'
        + '<td><span class="'+(u.gender==='male'?'gender-male':'gender-female')+'">'+u.gender+'</span></td>'
        + '<td>'+u.EnrolledDate+'</td>'
        + '<td>'+u.EnrolledCourses+'</td>'
        + '<td>'+u.role+'</td>'
        + '<td><span class="'+(u.status==='active'?'status-active':'status-inactive')+'">'+u.status+'</span></td>'
        + '<td class="right">'
        +   '<div class="row-actions">'
        +     '<button class="action-btn" data-edit="'+u.id+'"><i class="fa fa-pen"></i> Edit</button>'
        +     '<button class="action-btn danger" data-delete="'+u.id+'"><i class="fa fa-trash"></i> Delete</button>'
        +   '</div>'
        + '</td>'
        + '</tr>';
    }).join('');
  }

  function renderPayments(rows){
    var tbody = document.querySelector('#paymentsTable tbody');
    if (!tbody) return;
    rows = rows || data;
    tbody.innerHTML = rows.map(function(u){
      var paid = getPaid(u.email); var due = getDue(u.email);
      return '<tr>'
        + '<td>'+u.name+'</td>'
        + '<td>'+u.email+'</td>'
        + '<td>'+formatKES(paid)+'</td>'
        + '<td>'+formatKES(due)+'</td>'
        + '<td class="right">'
        +   '<div class="row-actions">'
        +     '<button class="action-btn" data-set-due="'+u.email+'"><i class="fa fa-file-invoice"></i> Set Due</button>'
        +     '<button class="action-btn primary" data-pay="'+u.email+'"><i class="fa fa-coins"></i> Record Payment</button>'
        +   '</div>'
        + '</td>'
        + '</tr>';
    }).join('');
  }

  function filterByRole(role){
    if (role==='all') return data;
    return data.filter(function(u){ return u.role===role; });
  }

  document.addEventListener('DOMContentLoaded', function(){
    renderRows(data);
    renderPayments(data);

    document.querySelectorAll('[data-filter-role]')?.forEach(function(btn){
      btn.addEventListener('click', function(){
        renderRows(filterByRole(this.getAttribute('data-filter-role')));
      });
    });

    var form = document.getElementById('userForm');
    if (form){
      form.addEventListener('admin:formSubmit', function(e){
        var fd = e.detail;
        var id = document.getElementById('userId').value;
        var user = {
          id: id ? parseInt(id,10) : (Math.max.apply(null, data.map(function(u){return u.id;})) + 1),
          name: document.getElementById('fullName').value,
          email: document.getElementById('email').value,
          role: document.getElementById('role').value,
          status: document.getElementById('status').value
        };
        if (id){
          var i = data.findIndex(function(u){return u.id===parseInt(id,10)});
          if (i>=0) data[i] = user;
        } else {
          data.push(user);
        }
        form.reset();
        document.getElementById('userId').value='';
        renderRows(data);
        renderPayments(data);
      });
    }

    document.getElementById('openCreateUser')?.addEventListener('click', function(){
      document.getElementById('userForm').scrollIntoView({ behavior:'smooth' });
    });

    document.getElementById('usersTable')?.addEventListener('click', function(e){
      var edit = e.target.closest('[data-edit]');
      var del = e.target.closest('[data-delete]');
      if (edit){
        var id = parseInt(edit.getAttribute('data-edit'),10);
        var u = data.find(function(x){return x.id===id});
        if (u){
          document.getElementById('userId').value = u.id;
          document.getElementById('fullName').value = u.name;
          document.getElementById('email').value = u.email;
          document.getElementById('role').value = u.role;
          document.getElementById('status').value = u.status;
          document.getElementById('userForm').scrollIntoView({ behavior:'smooth' });
        }
      }
      if (del){
        var idd = parseInt(del.getAttribute('data-delete'),10);
        data = data.filter(function(x){ return x.id!==idd; });
        renderRows(data);
        renderPayments(data);
      }
    });

    document.getElementById('userSearchBtn')?.addEventListener('click', function(){
      var q = (document.getElementById('userSearch').value||'').toLowerCase();
      var rows = data.filter(function(u){ return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q); });
      renderRows(rows);
      renderPayments(rows);
    });

    // Payments actions
    document.getElementById('paymentsTable')?.addEventListener('click', function(e){
      var setD = e.target.closest('[data-set-due]');
      var pay = e.target.closest('[data-pay]');
      if (setD){
        var email = setD.getAttribute('data-set-due');
        var input = prompt('Enter total due amount (KES) for '+email+':');
        var amt = Number(input);
        if (isFinite(amt) && amt >= 0){ setDue(email, amt); renderPayments(data); }
      }
      if (pay){
        var email2 = pay.getAttribute('data-pay');
        var input2 = prompt('Enter payment amount (KES) for '+email2+':');
        var amt2 = Number(input2);
        if (isFinite(amt2) && amt2 > 0){ setPaid(email2, getPaid(email2)+amt2); renderPayments(data); alert('Payment recorded: '+formatKES(amt2)); }
      }
    });

    // Payments filters
    document.querySelectorAll('[data-pay-filter]')?.forEach(function(btn){
      btn.addEventListener('click', function(){
        var f = this.getAttribute('data-pay-filter');
        var rows = data.filter(function(u){
          var due = getDue(u.email), paid = getPaid(u.email);
          if (f==='due') return due > paid;
          if (f==='cleared') return paid >= due && (due>0 || paid>0);
          return true;
        });
        renderPayments(rows);
      });
    });
  });
})();
