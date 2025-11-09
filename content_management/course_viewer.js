// Course Viewer JavaScript
class CourseViewer {
    constructor() {
        this.currentCourse = null;
        this.currentModule = null;
        this.currentSection = null;
        this.userProgress = {};
        
        this.initializeEventListeners();
        this.loadSampleData(); // Replace with API call in production
        this.updateUI();
    }

    initializeEventListeners() {
        // Mobile menu toggle
        const menuToggle = document.querySelector('.menu-toggle');
        const sidebar = document.querySelector('.course-sidebar');
        const overlay = document.querySelector('.sidebar-overlay');
        if (menuToggle && sidebar && overlay) {
            menuToggle.addEventListener('click', () => {
                sidebar.classList.toggle('active');
                overlay.classList.toggle('show');
            });
            overlay.addEventListener('click', () => {
                sidebar.classList.remove('active');
                overlay.classList.remove('show');
            });
        }

        // Module header clicks
        document.addEventListener('click', (e) => {
            const headerEl = e.target.closest('.module-header:not(.locked)');
            if (headerEl) this.toggleModule(headerEl);
        });

        // Section item clicks
        document.addEventListener('click', (e) => {
            const sectionItem = e.target.closest('.section-item:not(.locked)');
            if (sectionItem) this.loadSection(sectionItem);
        });

        // Navigation buttons
        const btnPrev = document.getElementById('btnPrev');
        const btnNext = document.getElementById('btnNext');
        const btnMark = document.getElementById('btnMarkComplete');
        const btnConfirm = document.getElementById('btnConfirm');
        
        if (btnPrev) btnPrev.addEventListener('click', () => this.navigate('prev'));
        if (btnNext) btnNext.addEventListener('click', () => this.navigate('next'));
        if (btnMark) btnMark.addEventListener('click', () => this.markModuleComplete());
        if (btnConfirm) btnConfirm.addEventListener('click', () => this.hideCompletionModal());

        // Close modal when clicking outside
        const modal = document.getElementById('completionModal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideCompletionModal();
                }
            });
        }
    }

    loadSampleData() {
        // Sample course data - Replace with API call in production
        this.currentCourse = {
            id: 1,
            title: "Web Development",
            progress: 25,
            modules: [
                {
                    id: 1,
                    title: "Introduction to Web Development",
                    order: 1,
                    isLocked: false,
                    isCompleted: true,
                    sections: [
                        { id: 1, title: "Welcome", type: "text", duration: "5 min", isCompleted: true },
                        { id: 2, title: "Course Overview", type: "text", duration: "10 min", isCompleted: true },
                        { id: 3, title: "Setting Up Environment", type: "video", duration: "15 min", isCompleted: false },
                        { id: 4, title: "Introduction to Web Development - Assignment", type: "assignment", duration: "45 min", isCompleted: false }
                    ]
                },
                {
                    id: 2,
                    title: "HTML Fundamentals",
                    order: 2,
                    isLocked: false,
                    isCompleted: false,
                    sections: [
                        { id: 5, title: "HTML Basics", type: "text", duration: "20 min", isCompleted: false },
                        { id: 6, title: "HTML Elements", type: "video", duration: "25 min", isCompleted: false },
                        { id: 7, title: "HTML Quiz", type: "quiz", duration: "15 min", isCompleted: false },
                        { id: 8, title: "HTML Fundamentals - Assignment", type: "assignment", duration: "45 min", isCompleted: false }
                    ]
                },
                {
                    id: 3,
                    title: "CSS Styling",
                    order: 3,
                    isLocked: true, // Locked until HTML module is completed
                    isCompleted: false,
                    sections: [
                        { id: 9, title: "CSS Introduction", type: "text", duration: "20 min", isCompleted: false },
                        { id: 10, title: "CSS Layouts", type: "video", duration: "30 min", isCompleted: false },
                        { id: 11, title: "CSS Assignment", type: "assignment", duration: "45 min", isCompleted: false }
                    ]
                },
                {
                    id: 4,
                    title: "JavaScript Basics",
                    order: 4,
                    isLocked: true,
                    isCompleted: false,
                    sections: [
                        { id: 12, title: "JavaScript Syntax", type: "text", duration: "25 min", isCompleted: false },
                        { id: 13, title: "DOM manipulation", type: "video", duration: "35 min", isCompleted: false },
                        { id: 14, title: "JavaScript Basics - Assignment", type: "assignment", duration: "45 min", isCompleted: false }
                    ]
                }
            ]
        };

        // Load user progress
        this.userProgress = {
            completedSections: [1, 2], // IDs of completed sections
            currentSection: 3
        };
    }

    renderModules() {
        const modulesList = document.getElementById('modulesList');
        if (!modulesList) return;
        
        modulesList.innerHTML = '';

        this.currentCourse.modules.forEach(module => {
            const moduleElement = this.createModuleElement(module);
            modulesList.appendChild(moduleElement);
        });
    }

    createModuleElement(module) {
        const moduleDiv = document.createElement('div');
        moduleDiv.className = 'module';
        
        const isLocked = module.isLocked;
        const isCompleted = module.isCompleted;

        moduleDiv.innerHTML = `
            <div class="module-header ${isLocked ? 'locked' : ''}">
                <div class="module-title">
                    <i class="fas ${isCompleted ? 'fa-check-circle' : 'fa-circle'} module-checkmark ${isLocked ? 'locked' : ''}"></i>
                    <span>${module.title}</span>
                </div>
                <i class="fas fa-chevron-down module-arrow"></i>
            </div>
            <div class="module-sections">
                ${module.sections.map(section => this.createSectionElement(section, isLocked)).join('')}
            </div>
        `;

        return moduleDiv;
    }

    createSectionElement(section, isModuleLocked) {
        const isCompleted = this.userProgress.completedSections.includes(section.id);
        const isLocked = isModuleLocked || this.isSectionLocked(section.id);
        const isActive = this.currentSection && this.currentSection.id === section.id;

        return `
            <div class="section-item ${isActive ? 'active' : ''} ${isLocked ? 'locked' : ''}" 
                 data-section-id="${section.id}">
                <div class="section-info">
                    <i class="fas ${isCompleted ? 'fa-check' : 'fa-circle'} section-checkmark ${isCompleted ? '' : 'incomplete'}"></i>
                    <span>${section.title}</span>
                </div>
                <div class="section-duration">${section.duration}</div>
            </div>
        `;
    }

    isSectionLocked(sectionId) {
        // Get all sections in order
        const allSections = this.currentCourse.modules.flatMap(module => module.sections);
        const currentIndex = allSections.findIndex(s => s.id === sectionId);
        
        // First section is never locked
        if (currentIndex === 0) return false;
        
        // Check if previous section is completed
        const previousSection = allSections[currentIndex - 1];
        return !this.userProgress.completedSections.includes(previousSection.id);
    }

    toggleModule(moduleHeader) {
        const moduleSections = moduleHeader.nextElementSibling;
        const arrow = moduleHeader.querySelector('.module-arrow');
        
        if (moduleSections && arrow) {
            moduleSections.classList.toggle('expanded');
            arrow.classList.toggle('fa-chevron-down');
            arrow.classList.toggle('fa-chevron-up');
        }
    }

    loadSection(sectionItem) {
        const sectionId = parseInt(sectionItem.dataset.sectionId);
        const section = this.findSectionById(sectionId);
        
        if (!section) return;

        this.currentSection = section;
        this.currentModule = this.findModuleBySectionId(sectionId);

        this.updateUI();
        this.renderSectionContent(section);
        
        // Close sidebar on mobile after selection
        if (window.innerWidth <= 768) {
            const sidebar = document.querySelector('.course-sidebar');
            const overlay = document.querySelector('.sidebar-overlay');
            if (sidebar) sidebar.classList.remove('active');
            if (overlay) overlay.classList.remove('show');
        }
    }

    findSectionById(sectionId) {
        if (!this.currentCourse || !this.currentCourse.modules) return null;
        
        for (const module of this.currentCourse.modules) {
            const section = module.sections.find(s => s.id === sectionId);
            if (section) return section;
        }
        return null;
    }

    findModuleBySectionId(sectionId) {
        if (!this.currentCourse || !this.currentCourse.modules) return null;
        
        return this.currentCourse.modules.find(module => 
            module.sections.some(section => section.id === sectionId)
        );
    }

    renderSectionContent(section) {
        const contentContainer = document.getElementById('contentContainer');
        const contentTitle = document.getElementById('contentTitle');
        
        if (!contentContainer || !contentTitle) return;

        contentTitle.textContent = section.title;

        switch(section.type) {
            case 'text':
                contentContainer.innerHTML = this.createTextContent(section);
                break;
            case 'video':
                contentContainer.innerHTML = this.createVideoContent(section);
                break;
            case 'quiz':
                contentContainer.innerHTML = this.createQuizContent(section);
                break;
            case 'assignment':
                contentContainer.innerHTML = this.createAssignmentContent(section);
                break;
            default:
                contentContainer.innerHTML = '<p>Content type not supported.</p>';
        }

        // Re-attach event listeners for dynamic content
        this.attachDynamicEventListeners();
    }

    attachDynamicEventListeners() {
        // Re-attach quiz submission handler
        const quizSubmitBtn = document.querySelector('.quiz-content .btn-mark-complete');
        if (quizSubmitBtn) {
            quizSubmitBtn.onclick = () => this.submitQuiz();
        }

        // Re-attach assignment submission handler
        const assignmentSubmitBtn = document.querySelector('.assignment-content .btn-mark-complete');
        if (assignmentSubmitBtn) {
            assignmentSubmitBtn.onclick = () => this.submitAssignment();
        }
    }

    createTextContent(section) {
        return `
            <div class="text-content">
                <h2>${section.title}</h2>
                <p>This is the text content for ${section.title}. In a real implementation, this would be loaded from your database or content management system.</p>
                <p>You can include formatted text, images, code examples, and other learning materials here.</p>
                <h3>Key Points</h3>
                <ul>
                    <li>Important concept 1</li>
                    <li>Important concept 2</li>
                    <li>Important concept 3</li>
                </ul>
            </div>
        `;
    }

    createVideoContent(section) {
        return `
            <div class="video-content">
                <h2>${section.title}</h2>
                <div class="video-placeholder">
                    <i class="fas fa-video" style="font-size: 3rem; color: var(--gray-500); margin-bottom: 1rem;"></i>
                    <p>Video content would be embedded here</p>
                    <p>Duration: ${section.duration}</p>
                </div>
                <div class="video-transcript">
                    <h3>Transcript</h3>
                    <p>Video transcript would appear here for accessibility and better understanding.</p>
                </div>
            </div>
        `;
    }

    createQuizContent(section) {
        return `
            <div class="quiz-content">
                <h2>${section.title}</h2>
                <p>Test your knowledge with this quiz. Select the correct answers and submit when ready.</p>
                
                <div class="quiz-question">
                    <h3>Question 1: What does HTML stand for?</h3>
                    <div class="quiz-options">
                        <label class="quiz-option">
                            <input type="radio" name="q1" value="a">
                            Hyper Text Markup Language
                        </label>
                        <label class="quiz-option">
                            <input type="radio" name="q1" value="b">
                            High Tech Modern Language
                        </label>
                        <label class="quiz-option">
                            <input type="radio" name="q1" value="c">
                            Hyper Transfer Markup Language
                        </label>
                    </div>
                </div>

                <div class="quiz-question">
                    <h3>Question 2: Which tag is used for paragraphs in HTML?</h3>
                    <div class="quiz-options">
                        <label class="quiz-option">
                            <input type="radio" name="q2" value="a">
                            &lt;paragraph&gt;
                        </label>
                        <label class="quiz-option">
                            <input type="radio" name="q2" value="b">
                            &lt;p&gt;
                        </label>
                        <label class="quiz-option">
                            <input type="radio" name="q2" value="c">
                            &lt;para&gt;
                        </label>
                    </div>
                </div>

                <button class="btn-mark-complete">
                    Submit Quiz <i class="fas fa-paper-plane"></i>
                </button>
            </div>
        `;
    }

    createAssignmentContent(section) {
        return `
            <div class="assignment-content">
                <h2>${section.title}</h2>
                
                <div class="assignment-instructions">
                    <h3>Instructions</h3>
                    <p>Create a simple HTML page that includes:</p>
                    <ul>
                        <li>A heading with your name</li>
                        <li>A paragraph about yourself</li>
                        <li>An ordered list of your top 3 skills</li>
                        <li>Proper HTML structure with doctype, html, head, and body tags</li>
                    </ul>
                    <p><strong>Submission Guidelines:</strong></p>
                    <ul>
                        <li>Submit your HTML file</li>
                        <li>File name: yourname_assignment.html</li>
                        <li>Due date: 7 days from now</li>
                    </ul>
                </div>

                <div class="submission-area">
                    <i class="fas fa-cloud-upload-alt" style="font-size: 2rem; color: var(--gray-500); margin-bottom: 1rem;"></i>
                    <h3>Submit Your Assignment</h3>
                    <p>Upload your HTML file or paste your code below</p>
                    
                    <div style="margin: 1.5rem 0;">
                        <input type="file" accept=".html,.txt" style="margin: 1rem 0;">
                    </div>
                    
                    <textarea placeholder="Or paste your code here..." rows="8" style="width: 100%; padding: 1rem; border: 1px solid var(--gray-300); border-radius: 6px; font-family: monospace;"></textarea>
                    
                    <button class="btn-mark-complete" style="margin-top: 1rem;">
                        Submit Assignment <i class="fas fa-paper-plane"></i>
                    </button>
                </div>
            </div>
        `;
    }

    navigate(direction) {
        if (!this.currentSection) return;

        const allSections = this.currentCourse.modules.flatMap(module => module.sections);
        const currentIndex = allSections.findIndex(s => s.id === this.currentSection.id);
        
        let newIndex;
        if (direction === 'next') {
            newIndex = currentIndex + 1;
        } else {
            newIndex = currentIndex - 1;
        }

        if (newIndex >= 0 && newIndex < allSections.length) {
            const newSection = allSections[newIndex];
            const sectionElement = document.querySelector(`[data-section-id="${newSection.id}"]`);
            
            if (sectionElement && !sectionElement.classList.contains('locked')) {
                this.loadSection(sectionElement);
            }
        }
    }

    markModuleComplete() {
        if (!this.currentModule) return;

        // Mark all sections in the current module as completed
        this.currentModule.sections.forEach(section => {
            if (!this.userProgress.completedSections.includes(section.id)) {
                this.userProgress.completedSections.push(section.id);
            }
        });

        // Mark the module as completed
        this.currentModule.isCompleted = true;
        
        this.updateProgress();
        this.updateUI();
        this.showCompletionModal();
    }

    submitQuiz() {
        // Simple quiz submission logic
        alert('Quiz submitted! In a real implementation, this would validate answers and calculate scores.');
        this.markCurrentSectionComplete();
    }

    submitAssignment() {
        // Simple assignment submission logic
        alert('Assignment submitted! In a real implementation, this would upload files and save submissions.');
        this.markCurrentSectionComplete();
    }

    markCurrentSectionComplete() {
        if (!this.currentSection) return;

        const sectionId = this.currentSection.id;
        
        if (!this.userProgress.completedSections.includes(sectionId)) {
            this.userProgress.completedSections.push(sectionId);
            this.updateProgress();
            this.updateUI();
        }
    }

    showCompletionModal() {
        const modal = document.getElementById('completionModal');
        if (modal) {
            modal.classList.add('active');
        }
    }

    hideCompletionModal() {
        const modal = document.getElementById('completionModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    updateProgress() {
        if (!this.currentCourse || !this.currentCourse.modules) return;
        
        const totalSections = this.currentCourse.modules.reduce((total, module) => total + module.sections.length, 0);
        const completedSections = this.userProgress.completedSections.length;
        const progress = Math.round((completedSections / totalSections) * 100);
        
        this.currentCourse.progress = progress;
        
        // Update progress bar
        const progressFill = document.querySelector('.progress-fill');
        const progressPercent = document.querySelector('.progress-percent');
        if (progressFill) progressFill.style.width = `${progress}%`;
        if (progressPercent) progressPercent.textContent = `${progress}%`;
    }

    updateUI() {
        this.renderModules();
        this.updateNavigationButtons();
        this.updateMarkCompleteButton();
    }

    updateMarkCompleteButton() {
        const btn = document.getElementById('btnMarkComplete');
        if (!btn || !this.currentModule) return;

        // Check if current section is the last section in the module
        const moduleSections = this.currentModule.sections;
        const isLastSection = moduleSections.length > 0 && 
                             this.currentSection && 
                             this.currentSection.id === moduleSections[moduleSections.length - 1].id;

        // Show button only for last section of incomplete modules
        if (isLastSection && !this.currentModule.isCompleted) {
            btn.style.display = 'flex';
        } else {
            btn.style.display = 'none';
        }

        // Update button state
        if (this.currentModule.isCompleted) {
            btn.innerHTML = 'Module Completed <i class="fas fa-check"></i>';
            btn.classList.add('completed');
        } else {
            btn.innerHTML = 'Mark Module Complete <i class="fas fa-check"></i>';
            btn.classList.remove('completed');
        }
    }

    updateNavigationButtons() {
        const btnPrev = document.getElementById('btnPrev');
        const btnNext = document.getElementById('btnNext');
        
        if (!this.currentSection) return;

        const allSections = this.currentCourse.modules.flatMap(module => module.sections);
        const currentIndex = allSections.findIndex(s => s.id === this.currentSection.id);
        
        // Update previous button
        if (btnPrev) {
            const hasPrevious = currentIndex > 0;
            btnPrev.disabled = !hasPrevious;
            btnPrev.style.opacity = hasPrevious ? '1' : '0.5';
        }
        
        // Update next button
        if (btnNext) {
            const hasNext = currentIndex < allSections.length - 1;
            const nextSection = hasNext ? allSections[currentIndex + 1] : null;
            const isNextLocked = nextSection ? this.isSectionLocked(nextSection.id) : true;
            
            btnNext.disabled = !hasNext || isNextLocked;
            btnNext.style.opacity = (!hasNext || isNextLocked) ? '0.5' : '1';
        }
    }
}

// Initialize course viewer when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.courseViewer = new CourseViewer();
});