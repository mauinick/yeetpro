// YeetPro - Dynamic Content Loading

// Theme Management
let currentTheme = localStorage.getItem('theme') || 'light';
document.documentElement.setAttribute('data-theme', currentTheme);

function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    localStorage.setItem('theme', currentTheme);
}

// Navigation
document.addEventListener('DOMContentLoaded', function() {
    var path = window.location.pathname;
    var navLinks = document.querySelectorAll('.unav-item__link');
    
    // Update active nav state
    navLinks.forEach(function(link) {
        if (path.includes(link.getAttribute('href'))) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
    
    // Mobile menu toggle (if needed in future)
    var mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function() {
            var navLinksContainer = document.querySelector('.unav__list');
            if (navLinksContainer) {
                navLinksContainer.classList.toggle('active');
            }
        });
    }
});

// Load Articles (placeholder for future blog posts)
function loadArticles() {
    var articlesList = document.getElementById('articles-list');
    if (!articlesList) return;
    
    var articles = [
        {
            id: 1,
            title: "Welcome to Yeet Pro",
            excerpt: "A personal blog exploring technology, productivity, and life experiments.",
            date: "April 7, 2024",
            category: "Welcome",
            image: "/images/welcome.jpg"
        },
        {
            id: 2,
            title: "Setting Up My Local AI Environment",
            excerpt: "How I'm running local LLMs on constrained hardware with llama.cpp and optimizing for token efficiency.",
            date: "April 5, 2024",
            category: "Tech",
            image: "/images/ai-setup.jpg"
        },
        {
            id: 3,
            title: "Property Tax Disputes - A Technical Approach",
            excerpt: "Using web scraping and data analysis to challenge property assessments.",
            date: "April 1, 2024",
            category: "Tech",
            image: "/images/property-analysis.jpg"
        },
        {
            id: 4,
            title: "REI Cedar Design System - Nature-Inspired Colors",
            excerpt: "Exploring REI's new design system with earth tones and natural greens.",
            date: "April 16, 2026",
            category: "Design",
            image: "/images/rei-design.jpg"
        }
    ];
    
    articlesList.innerHTML = articles.map(function(article) {
        return '<div class="cdr-card_15-5-1 ea-card">' +
            '<div class="ea-card__content">' +
            '<p class="cdr-text_15-5-1 ea-card__eyebrow">' + article.category + '</p>' +
            '<h3 class="cdr-text_15-5-1 ea-card__title">' + article.title + '</h3>' +
            '<p class="cdr-text_15-5-1 ea-card__desc">' + article.excerpt + '</p>' +
            '<p class="cdr-text_15-5-1 ea-card__meta">' + article.date + '</p>' +
            '</div>' +
            '</div>';
    }).join('');
}

// Initialize
loadArticles();

// Export for global access
window.toggleTheme = toggleTheme;
window.loadArticles = loadArticles;
window.refreshDashboard = refreshDashboard;
