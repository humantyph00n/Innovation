
# Generic Modal Component Architecture

## Overview
A flexible, reusable modal system that can dynamically display messages or forms across all pages in the application. The modal will be globally accessible through a context provider and custom hook.

## Core Components

### 1. Modal Component (`src/Components/Modal.jsx`)
The main modal component that renders different content types based on configuration.

**Props:**
- `isOpen`: Boolean to control visibility
- `onClose`: Function called when modal is closed
- `config`: Object containing modal configuration
  - `type`: 'message' | 'form' | 'custom'
  - `title`: Modal title
  - `content`: Content to display (for message type)
  - `fields`: Form field definitions (for form type)
  - `onSubmit`: Form submission handler
  - `buttons`: Custom button configuration
  - `size`: 'small' | 'medium' | 'large'
  - `closeOnOverlay`: Boolean to enable/disable overlay click closing
  - `showCloseButton`: Boolean to show/hide close button

### 2. ModalProvider (`src/Context/ModalContext.jsx`)
Context provider for global modal state management.

**State:**
- `modals`: Array of active modal configurations
- `activeModal`: Currently displayed modal

**Methods:**
- `openModal(config)`: Opens a modal with given configuration
- `closeModal(modalId)`: Closes specific modal
- `closeAllModals()`: Closes all modals
- `updateModal(modalId, config)`: Updates modal configuration

### 3. useModal Hook (`src/Hooks/useModal.js`)
Custom hook for easy modal interaction.

**Returns:**
- `openModal(config)`: Function to open modal
- `closeModal()`: Function to close current modal
- `isOpen`: Current modal open state
- `modalConfig`: Current modal configuration

## Modal Types

### Message Modal
Simple modal for displaying messages, alerts, or confirmations.

```javascript
{
  type: 'message',
  title: 'Success',
  content: 'Your action was completed successfully!',
  buttons: [
    { text: 'OK', action: 'close', variant: 'primary' }
  ]
}
```

### Form Modal
Dynamic form modal with validation support.

```javascript
{
  type: 'form',
  title: 'Create Table',
  fields: [
    {
      name: 'tableName',
      type: 'text',
      label: 'Table Name',
      placeholder: 'Enter table name',
      required: true,
      validation: {
        minLength: 6,
        pattern: /^[a-zA-Z0-9\s]+$/
      }
    },
    {
      name: 'maxPlayers',
      type: 'number',
      label: 'Max Players',
      defaultValue: 4,
      min: 2,
      max: 8
    }
  ],
  onSubmit: async (formData) => {
    // Handle form submission
    return { success: true };
  },
  buttons: [
    { text: 'Cancel', action: 'close', variant: 'secondary' },
    { text: 'Create', action: 'submit', variant: 'primary' }
  ]
}
```

### Custom Modal
For complex content that doesn't fit message or form patterns.

```javascript
{
  type: 'custom',
  title: 'Custom Content',
  render: () => <CustomComponent />,
  size: 'large'
}
```

## Form Field Types

Supported field types for form modals:
- `text`: Text input
- `number`: Number input
- `email`: Email input
- `password`: Password input
- `textarea`: Multi-line text
- `select`: Dropdown selection
- `checkbox`: Checkbox input
- `radio`: Radio button group
- `date`: Date picker
- `file`: File upload

## Validation

Built-in validation rules:
- `required`: Field is required
- `minLength`: Minimum string length
- `maxLength`: Maximum string length
- `min`: Minimum numeric value
- `