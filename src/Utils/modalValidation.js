// Validation utility functions for modal forms

export const validateField = (value, validation = {}) => {
  const errors = [];

  // Required validation
  if (validation.required && !value) {
    errors.push('This field is required');
  }

  // String validations
  if (typeof value === 'string') {
    // Min length
    if (validation.minLength && value.length < validation.minLength) {
      errors.push(`Minimum length is ${validation.minLength} characters`);
    }

    // Max length
    if (validation.maxLength && value.length > validation.maxLength) {
      errors.push(`Maximum length is ${validation.maxLength} characters`);
    }

    // Pattern matching
    if (validation.pattern && !validation.pattern.test(value)) {
      errors.push(validation.patternMessage || 'Invalid format');
    }

    // Email validation
    if (validation.email) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(value)) {
        errors.push('Please enter a valid email address');
      }
    }
  }

  // Number validations
  if (typeof value === 'number' || !isNaN(value)) {
    const numValue = Number(value);
    
    // Min value
    if (validation.min !== undefined && numValue < validation.min) {
      errors.push(`Minimum value is ${validation.min}`);
    }

    // Max value
    if (validation.max !== undefined && numValue > validation.max) {
      errors.push(`Maximum value is ${validation.max}`);
    }
  }

  // Custom validation function
  if (validation.custom && typeof validation.custom === 'function') {
    const customResult = validation.custom(value);
    if (customResult !== true) {
      errors.push(customResult || 'Validation failed');
    }
  }

  return errors;
};

export const validateForm = (formData, fields) => {
  const errors = {};
  let isValid = true;

  fields.forEach(field => {
    const value = formData[field.name];
    const fieldErrors = validateField(value, field.validation);
    
    if (fieldErrors.length > 0) {
      errors[field.name] = fieldErrors;
      isValid = false;
    }
  });

  return { isValid, errors };
};

// Helper to get initial form values from field definitions
export const getInitialFormValues = (fields) => {
  const initialValues = {};
  
  fields.forEach(field => {
    if (field.defaultValue !== undefined) {
      initialValues[field.name] = field.defaultValue;
    } else {
      // Set default values based on field type
      switch (field.type) {
        case 'checkbox':
          initialValues[field.name] = false;
          break;
        case 'number':
          initialValues[field.name] = field.min || 0;
          break;
        case 'select':
          initialValues[field.name] = field.options?.[0]?.value || '';
          break;
        default:
          initialValues[field.name] = '';
      }
    }
  });

  return initialValues;
};

// Format error messages for display
export const formatErrorMessage = (errors) => {
  if (Array.isArray(errors)) {
    return errors[0]; // Return first error
  }
  return errors;
};