document.addEventListener('DOMContentLoaded', () => {

    // --- CONFIGURATION ---
    const CARDS_PER_PAGE = 6;
    const PRIVATE_INDICATOR = '&';
    const UNAVAILABLE_INDICATOR = '#';

    // --- STATE ---
    let allProjects = [];
    let currentCategory = 'JAVA';
    let currentPage = 1;

    // --- DOM ELEMENTS ---
    const projectsGrid = document.getElementById('projects-grid');
    const paginationContainer = document.getElementById('pagination-container');
    const categoryLinks = document.querySelectorAll('.category-link');
    const heroContactBtn = document.getElementById('hero-contact-btn');
    const contactSection = document.getElementById('contact-section');

    // --- HELPER FUNCTION ---
    const generateToolClass = (name) => name.toLowerCase().replace(/\s+/g, '-').replace(/\./g, '');

    async function init() {
        await loadProjects();
        setupEventListeners();
        render();
    }

    async function loadProjects() {
        try {
            const response = await fetch('projects.json');
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            allProjects = await response.json();
        } catch (error) {
            console.error("Could not load projects:", error);
            projectsGrid.innerHTML = "<p>Error loading projects. Please try again later.</p>";
        }
    }

    function setupEventListeners() {
        categoryLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                currentCategory = e.target.dataset.category;
                currentPage = 1;
                categoryLinks.forEach(l => l.classList.remove('active'));
                e.target.classList.add('active');
                render();
            });
        });

        heroContactBtn.addEventListener('click', () => {
            contactSection.scrollIntoView({behavior: 'smooth'});
        });
    }

    function render() {
        const filteredProjects = allProjects.filter(p => p.category === currentCategory);
        renderCards(filteredProjects);
        renderPagination(filteredProjects.length);
    }

    function renderCards(projects) {
        projectsGrid.innerHTML = '';
        const startIndex = (currentPage - 1) * CARDS_PER_PAGE;
        const endIndex = startIndex + CARDS_PER_PAGE;
        const projectsToDisplay = projects.slice(startIndex, endIndex);

        if (projectsToDisplay.length === 0) {
            projectsGrid.innerHTML = `<p class="no-projects">No projects found in this category.</p>`;
            return;
        }

        projectsToDisplay.forEach(project => {
            const toolsHtml = project.tools.map(tool =>
                `<span class="tool-tag tool-${generateToolClass(tool)}">${tool}</span>`
            ).join('');

            let buttonsHtml = '';

            if (project.liveLink.trim() === PRIVATE_INDICATOR || project.repoLink.trim() === PRIVATE_INDICATOR) {
                buttonsHtml = `<button class="btn" disabled>Private</button>`;
            } else {
                let liveDemoButtonHtml = '';
                let repoButtonHtml = '';

                if (project.liveLink.trim() === UNAVAILABLE_INDICATOR) {
                    liveDemoButtonHtml = `<button class="btn" disabled>Unavailable</button>`;
                } else {
                    liveDemoButtonHtml = `<a href="${project.liveLink}" target="_blank" class="btn">View Live Demo</a>`;
                }

                if (project.repoLink.trim() === UNAVAILABLE_INDICATOR) {
                    repoButtonHtml = `<button class="btn" disabled>Unavailable</button>`;
                } else {
                    repoButtonHtml = `<a href="${project.repoLink}" target="_blank" class="btn">GitHub Repo</a>`;
                }

                buttonsHtml = liveDemoButtonHtml + repoButtonHtml;
            }

            const card = `
                <div class="project-card">
                    <h4>${project.title}</h4>
                    <p>${project.description}</p>
                    <div class="tools-container">
                        <div class="label">Tools Used:</div>
                        <div class="tools-tags">${toolsHtml}</div>
                    </div>
                    <div class="project-links">
                        ${buttonsHtml}
                    </div>
                </div>
            `;
            projectsGrid.innerHTML += card;
        });
    }

    function renderPagination(totalItems) {
        paginationContainer.innerHTML = '';
        const totalPages = Math.ceil(totalItems / CARDS_PER_PAGE);
        if (totalPages <= 1) return;

        for (let i = 1; i <= totalPages; i++) {
            const button = document.createElement('button');
            button.innerText = i;
            button.classList.toggle('active', i === currentPage);
            button.addEventListener('click', () => {
                currentPage = i;
                render();
                projectsGrid.scrollIntoView({behavior: 'smooth'});
            });
            paginationContainer.appendChild(button);
        }
    }

    init();
});