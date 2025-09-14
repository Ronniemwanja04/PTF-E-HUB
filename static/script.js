document.addEventListener('DOMContentLoaded', function() {
    // Navigation functionality
    const menuLinks = document.querySelectorAll('.sidebar-menu a');
    const sectionContents = document.querySelectorAll('.section-content');
    const menuToggle = document.querySelector('.menu-toggle');
    const sidebar = document.querySelector('.sidebar');
    const collapseBtn = document.querySelector('.collapse-btn');
    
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
    menuToggle.addEventListener('click', function() {
        sidebar.classList.toggle('active');
    });
    
    // Collapse sidebar
    collapseBtn.addEventListener('click', function() {
        sidebar.classList.toggle('collapsed');
        document.querySelector('.main-content').classList.toggle('sidebar-collapsed');
    });
    
    // Simulate progress updates
    simulateProgress();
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