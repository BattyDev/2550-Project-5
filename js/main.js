/*
Project:  Project5-About Me
Name: Cody Adcock
Submitted: 10/08/25

Changes:
- Created visitor registration form with validation
- Added form validation library and handlers
- Implemented flexbox layout for responsive form
- Added page switching for visitor form modal
- Restructured JS into modular files (main.js, validation.js, page.js)
*/

// Initialize validation for the visitor form
function initValidation(formSelector) {
    const form = document.querySelector(formSelector);
    
    if (!form) return;
    
    // Add change event listeners for real-time validation
    const inputs = form.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
        input.addEventListener('change', function() {
            validateField(this);
        });
    });
    
    // Handle form submission
    form.addEventListener('submit', function(event) {
        event.preventDefault();
        event.stopPropagation();
        
        if (validateForm(form)) {
            showThankYou();
            const formSection = document.getElementById('visitorFormSection');
            if (formSection) {
                formSection.style.display = 'none';
            }
            form.reset();
        }
    });
}

// Validate individual field
function validateField(input) {
    const id = input.id;
    
    switch(id) {
        case 'firstName':
        case 'lastName':
        case 'address':
        case 'city':
            checkRequired(id, 'This field is required');
            break;
        case 'state':
            checkRequired(id, 'State is required');
            if (input.value) {
                validateState(id, 'Please enter a valid state abbreviation');
            }
            break;
        case 'zip':
            checkRequired(id, 'Zip code is required');
            if (input.value) {
                checkFormat(id, 'Please enter a valid 5-digit zip code', zipRegex);
            }
            break;
        case 'phone':
            checkRequired(id, 'Phone number is required');
            if (input.value) {
                checkFormat(id, 'Please enter a valid phone number', phoneRegex);
            }
            break;
        case 'email':
            checkRequired(id, 'Email is required');
            if (input.value) {
                checkFormat(id, 'Please enter a valid email address', emailRegex);
            }
            break;
        case 'howFound':
            checkRequired(id, 'Please select how you found this page');
            break;
    }
}

// Validate entire form
function validateForm(form) {
    let isValid = true;
    
    // Validate required text fields
    if (!checkRequired('firstName', 'First name is required')) {
        isValid = false;
    }
    if (!checkRequired('lastName', 'Last name is required')) {
        isValid = false;
    }
    if (!checkRequired('address', 'Address is required')) {
        isValid = false;
    }
    if (!checkRequired('city', 'City is required')) {
        isValid = false;
    }
    
    // Validate state
    const stateField = document.getElementById('state');
    if (stateField.value) {
        if (!validateState('state', 'Please enter a valid state abbreviation')) {
            isValid = false;
        }
    } else {
        if (!checkRequired('state', 'State is required')) {
            isValid = false;
        }
    }
    
    // Validate zip
    const zipField = document.getElementById('zip');
    if (zipField.value) {
        if (!checkFormat('zip', 'Please enter a valid 5-digit zip code', zipRegex)) {
            isValid = false;
        }
    } else {
        if (!checkRequired('zip', 'Zip code is required')) {
            isValid = false;
        }
    }
    
    // Validate phone
    const phoneField = document.getElementById('phone');
    if (phoneField.value) {
        if (!checkFormat('phone', 'Please enter a valid phone number', phoneRegex)) {
            isValid = false;
        }
    } else {
        if (!checkRequired('phone', 'Phone number is required')) {
            isValid = false;
        }
    }
    
    // Validate email
    const emailField = document.getElementById('email');
    if (emailField.value) {
        if (!checkFormat('email', 'Please enter a valid email address', emailRegex)) {
            isValid = false;
        }
    } else {
        if (!checkRequired('email', 'Email is required')) {
            isValid = false;
        }
    }
    
    // Validate at least one checkbox in how found group
    const checkboxes = document.querySelectorAll('input[name="howFound"]:checked');
    if (checkboxes.length === 0) {
        isValid = false;
        const errorDiv = document.querySelector('.checkbox-error');
        if (errorDiv) {
            errorDiv.textContent = 'Please select at least one option';
            errorDiv.style.display = 'block';
        }
        // Add was-validated class to first checkbox for CSS styling
        const firstCheckbox = document.querySelector('input[name="howFound"]');
        if (firstCheckbox) {
            firstCheckbox.classList.add('was-validated');
        }
    } else {
        const errorDiv = document.querySelector('.checkbox-error');
        if (errorDiv) {
            errorDiv.style.display = 'none';
            errorDiv.textContent = '';
        }
        const checkboxGroup = document.querySelectorAll('input[name="howFound"]');
        checkboxGroup.forEach(cb => cb.classList.remove('was-validated'));
    }
    
    return isValid;
}

// Show thank you message
function showThankYou() {
    const thankYouDiv = document.getElementById('thankYou');
    if (thankYouDiv) {
        thankYouDiv.style.display = 'block';
        // Auto-hide after 3 seconds
        setTimeout(() => {
            thankYouDiv.style.display = 'none';
        }, 3000);
    }
}

// Initialize when DOM is ready
document.addEventListener("DOMContentLoaded", function(event) {
    initValidation("#visitorForm");
});
