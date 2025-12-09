// Page switching and theme management

// Show a page/section by ID
function showPage(pageId) {
    const pages = document.querySelectorAll('section[class*="page"]');
    pages.forEach(page => {
        page.style.display = 'none';
    });
    
    const selectedPage = document.getElementById(pageId);
    if (selectedPage) {
        selectedPage.style.display = 'block';
    }
}

// Toggle visitor form visibility
function toggleVisitorForm() {
    const form = document.getElementById('visitorFormSection');
    const thankYou = document.getElementById('thankYou');
    
    if (form.style.display === 'none' || form.style.display === '') {
        form.style.display = 'block';
        if (thankYou) {
            thankYou.style.display = 'none';
        }
    } else {
        form.style.display = 'none';
    }
}

// Close visitor form
function closeVisitorForm() {
    const form = document.getElementById('visitorFormSection');
    if (form) {
        form.style.display = 'none';
    }
}
