document.addEventListener('DOMContentLoaded', function() {
    // Navigation functionality
    const menuLinks = document.querySelectorAll('.sidebar-menu a');
    const sectionContents = document.querySelectorAll('.section-content');
    const menuToggle = document.querySelector('.menu-toggle');
    const sidebar = document.querySelector('.sidebar');
    const collapseBtn = document.querySelector('.collapse-btn');
    const userProfile = document.querySelector('.user-profile');
    
    // Handle navigation clicks
    menuLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // Only handle links with hashes that match section IDs
            const targetId = this.getAttribute('href');
            if (targetId.startsWith('#')) {
                e.preventDefault();
                
                // Remove active class from all links
                menuLinks.forEach(l => l.classList.remove('active'));
                
                // Add active class to clicked link
                this.classList.add('active');
                
                // Hide all sections
                sectionContents.forEach(section => section.classList.remove('active'));
                
                // Show the target section if it exists
                const targetSection = document.querySelector(targetId);
                if (targetSection) {
                    targetSection.classList.add('active');
                    // Update page title
                    document.querySelector('.header-left h1').textContent = this.querySelector('span').textContent;
                }
                
                // On mobile, close sidebar after selection
                if (window.innerWidth < 768) {
                    sidebar.classList.remove('active');
                }
            }
        });
    });
    
    // Toggle sidebar on mobile
    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
    }
    
    // Collapse sidebar
    if (collapseBtn) {
        collapseBtn.addEventListener('click', function() {
            sidebar.classList.toggle('collapsed');
            const main = document.querySelector('.main-content');
            if (main) main.classList.toggle('sidebar-collapsed');
        });
    }
    
    // Profile dropdown toggle (mobile-friendly, accessible)
    if (userProfile) {
        const setOpen = (open) => {
            if (open) {
                userProfile.classList.add('open');
                userProfile.setAttribute('aria-expanded', 'true');
            } else {
                userProfile.classList.remove('open');
                userProfile.setAttribute('aria-expanded', 'false');
            }
        };

        // Prevent premature closing while interacting inside dropdown (touch/click)
        let dropdownCloseLockUntil = 0;
        const keepDropdownOpenFor = (ms) => { dropdownCloseLockUntil = Date.now() + ms; };
        const userDropdown = userProfile.querySelector('.user-dropdown');

        // Make focusable for keyboard users
        if (!userProfile.hasAttribute('tabindex')) userProfile.setAttribute('tabindex','0');
        userProfile.setAttribute('role', 'button');

        userProfile.addEventListener('click', function(e) {
            const link = e.target.closest('a');
            const isOpen = userProfile.classList.contains('open');
            const clickedInsideDropdown = !!e.target.closest('.user-dropdown');

            if (link) {
                if (!isOpen) {
                    // First tap opens instead of navigating
                    e.preventDefault();
                    setOpen(true);
                } else {
                    // Allow navigation when already open
                    setOpen(false);
                }
                e.stopPropagation();
                return;
            }

            if (!clickedInsideDropdown) {
                // Toggle when clicking avatar/name/caret
                e.preventDefault();
                setOpen(!isOpen);
                e.stopPropagation();
            }
        });

        // Keyboard support (Enter/Space toggles)
        userProfile.addEventListener('keydown', function(e){
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setOpen(!userProfile.classList.contains('open'));
            }
        });

        // Keep open while clicking/tapping inside the dropdown
        if (userDropdown) {
            ['pointerdown','click','focusin','mouseenter'].forEach(function(evt){
                userDropdown.addEventListener(evt, function(ev){
                    keepDropdownOpenFor(400);
                    ev.stopPropagation();
                });
            });
        }

        // Close when clicking outside (with short lock to allow link activation)
        document.addEventListener('click', function(e){
            if (Date.now() < dropdownCloseLockUntil) return;
            if (!e.target.closest('.user-profile')) setOpen(false);
        });

        // Close on Escape key
        document.addEventListener('keydown', function(e){
            if (e.key === 'Escape') setOpen(false);
        });
    }
    
    // Mobile search: expand/collapse input on small screens
    const headerSearchBar = document.querySelector('.header .search-bar');
    const headerSearchInput = headerSearchBar ? headerSearchBar.querySelector('input') : null;
    const headerSearchBtn = headerSearchBar ? headerSearchBar.querySelector('button') : null;
    if (headerSearchBar && headerSearchBtn) {
        headerSearchBtn.addEventListener('click', function(e){
            if (window.innerWidth < 768) {
                if (!headerSearchBar.classList.contains('active')) {
                    e.preventDefault();
                    headerSearchBar.classList.add('active');
                    if (headerSearchInput) {
                        setTimeout(function(){ headerSearchInput.focus(); }, 0);
                    }
                }
            }
        });
        document.addEventListener('click', function(e){
            if (window.innerWidth < 768 && headerSearchBar.classList.contains('active')) {
                if (!e.target.closest('.search-bar')) headerSearchBar.classList.remove('active');
            }
        });
        document.addEventListener('keydown', function(e){
            if (e.key === 'Escape' && headerSearchBar.classList.contains('active')) {
                headerSearchBar.classList.remove('active');
            }
        });
    }

    // Simulate progress updates
    simulateProgress();

    // Populate Upcoming sessions on dashboard from placeholder schedules/events
    try {
        const upcomingList = document.getElementById('upcomingList');
        if (upcomingList) {
            // Build a small list of next 5 items: classes (Mon/Wed/Fri) + special events
            const now = new Date();
            const items = [];

            // Generate the next week Mon/Wed/Fri placeholders similar to class-session page
            function pushClass(dow, time, title, course, instructor) {
                const d = nextDow(dow);
                items.push({ date: d, time, title, course, instructor, type: 'class' });
            }
            function nextDow(targetDow) {
                const d = new Date(now);
                const diff = (targetDow + 7 - d.getDay()) % 7 || 7; // next occurrence
                d.setDate(d.getDate() + diff);
                d.setHours(0,0,0,0);
                return d;
            }
            pushClass(1, '09:00', 'Web Dev - Flexbox & Grid', 'Web Development Essentials', 'David Otieno');
            pushClass(3, '11:00', 'Data Science - Pandas 101', 'Data Science Foundations', 'Mary Wanjiru');
            pushClass(5, '14:00', 'Graphic Design - Color Theory', 'Graphic Design Basics', 'Aisha Mwangi');

            // Special events placeholders
            const special = [
                { dayOffset: 2, time: '18:00', title: 'Masterclass: Building Your Portfolio', type: 'masterclass' },
                { dayOffset: 4, time: '16:00', title: 'Game Day: Coding Challenges', type: 'game' },
            ];
            special.forEach(function(ev){
                const d = new Date(now);
                d.setDate(d.getDate() + ev.dayOffset);
                d.setHours(0,0,0,0);
                items.push({ date: d, time: ev.time, title: ev.title, course: 'Special Event', instructor: '', type: ev.type });
            });

            items.sort(function(a,b){ return a.date - b.date || a.time.localeCompare(b.time); });
            const upcoming = items.slice(0,3);
            upcomingList.innerHTML = upcoming.map(function(it){
                const dayLabel = it.date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
                const badge = it.type && it.type !== 'class' ? ('<span class="event-badge ' + it.type + '">' + it.type + '</span>') : '';
                return '<li class="week-item">'
                    + '<div class="session">'
                    + '<div class="time">' + it.time + '</div>'
                    + '<div class="info">'
                    + '<div class="title">' + it.title + '</div>'
                    + '<div class="meta">'
                    + '<span class="meta-item"><i class="fa-regular fa-calendar"></i> ' + dayLabel + ' • ' + it.time + '</span>'
                    + (badge ? '<span class="meta-item">' + badge + '</span>' : '')
                    + '</div>'
                    + '</div>'
                    + '</div>'
                    + '</li>';
            }).join('');
        }
    } catch (e) {
    }
});

function simulateProgress() {
    // Simulate progress updates for dashboard progress bars
    setTimeout(() => {
        const progressBars = document.querySelectorAll('.progress-fill');
        progressBars.forEach(bar => {
            const randomProgress = Math.floor(Math.random() * 30);
            bar.style.width = `${randomProgress}%`;
            
            // Update the percentage text
            const progressInfo = bar.closest('.progress-container').querySelector('.progress-info');
            const percentSpan = progressInfo.querySelector('span:last-child');
            percentSpan.textContent = `${randomProgress}%`;
        });
    }, 1000);
}