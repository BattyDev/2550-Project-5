// Regex patterns for validation
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^(\d{3}[-.\s]?)?\d{3}[-.\s]?\d{4}$/;
const zipRegex = /^\d{5}$/;

// State abbreviations array
const stateAbbreviations = [
    'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
    'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
    'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
    'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
    'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
];

// Set the validity state and display error message
function setElementValidity(id, valid, message) {
    const element = document.getElementById(id);
    const errorDiv = element.nextElementSibling;
    
    if (valid) {
        element.setCustomValidity('');
        element.classList.remove('was-validated');
    } else {
        element.setCustomValidity(message);
        element.classList.add('was-validated');
        if (errorDiv && errorDiv.classList.contains('errorMsg')) {
            errorDiv.textContent = message;
        }
    }
}

// Check if a required field has a value
function checkRequired(fieldId, requiredMessage) {
    const element = document.getElementById(fieldId);
    let isValid = false;
    
    // Handle checkbox groups
    if (element.type === 'checkbox') {
        const checkboxGroup = document.getElementsByName(element.name);
        isValid = Array.from(checkboxGroup).some(cb => cb.checked);
    } else {
        isValid = element.value.trim() !== '';
    }
    
    // Only set validity on the first checkbox of a group if it's a checkbox
    if (element.type === 'checkbox' && !isValid) {
        element.classList.add('was-validated');
    } else if (element.type !== 'checkbox') {
        setElementValidity(fieldId, isValid, requiredMessage);
    }
    
    return isValid;
}

// Check if a field value matches a regex pattern
function checkFormat(fieldId, badFormatMessage, regex) {
    const element = document.getElementById(fieldId);
    const isValid = regex.test(element.value);
    
    setElementValidity(fieldId, isValid, badFormatMessage);
    return isValid;
}

// Validate that state is in the state abbreviations array
function validateState(fieldId, invalidMessage) {
    const element = document.getElementById(fieldId);
    const isValid = stateAbbreviations.includes(element.value.toUpperCase());
    
    setElementValidity(fieldId, isValid, invalidMessage);
    return isValid;
}
