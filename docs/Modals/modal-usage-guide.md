
# Modal System Usage Guide

## Overview
The modal system provides a flexible, reusable way to display messages, forms, and custom content in modal dialogs throughout the application.

## Setup
The modal system is already integrated at the app level in `Innovation.jsx`. No additional setup is required.

## Basic Usage

### Import the Hook
```javascript
import { useModal } from '../Hooks/useModal';
```

### Using the Modal Hook
```javascript
function MyComponent() {
  const { showMessage, showConfirm, showForm, showError, showSuccess } = useModal();
  
  // Your component code
}
```

## Modal Types

### 1. Message Modal
Display simple messages or information to users.

```javascript
const { showMessage } = useModal();

// Simple message
showMessage('Welcome!', 'Welcome to the Innovation game platform.');

// With custom button
showMessage('Information', 'Your session will expire in 5 minutes.', {
  buttons: [
    { text: 'Got it', action: 'close', variant: 'primary' }
  ]
});
```

### 2. Confirmation Modal
Ask users to confirm actions.

```javascript
const { showConfirm } = useModal();

showConfirm(
  'Delete Table',
  'Are you sure you want to delete this table? This action cannot be undone.',
  () => {
    // Handle confirmation
    console.log('Table deleted');
  },
  {
    confirmText: 'Delete',
    cancelText: 'Keep Table',
    confirmVariant: 'danger'
  }
);
```

### 3. Form Modal
Collect user input through dynamic forms.

```javascript
const { showForm } = useModal();

showForm(
  'Create New Table',
  [
    {
      name: 'tableName',
      type: 'text',
      label: 'Table Name',
      placeholder: 'Enter table name',
      required: true,
      minLength: 6
    },
    {
      name: 'maxPlayers',
      type: 'number',
      label: 'Maximum Players',
      defaultValue: 4,
      min: 2,
      max: 8,
      required: true
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Description',
      placeholder: 'Optional table description',
      rows: 3
    }
  ],
  async (formData) => {
    // Handle form submission
    console.log('Form data:', formData);
    // Return success to close modal
    return { success: true };
  }
);
```

### 4. Error Modal
Display error messages with appropriate styling.

```javascript
const { showError } = useModal();

showError('Connection Error', 'Unable to connect to the game server. Please try again later.');
```

### 5. Success Modal
Display success messages with appropriate styling.

```javascript
const { showSuccess } = useModal();

showSuccess('Table Created', 'Your table has been created successfully!');
```

## Advanced Usage

### Custom Modal Configuration
Use the `openModal` function for full control over modal configuration.

```javascript
const { openModal } = useModal();

openModal({
  type: 'message',
  title: 'Custom Modal',
  content: 'This is a custom configured modal.',
  size: 'large',
  theme: 'warning',
  closeOnOverlay: false,
  showCloseButton: false,
  buttons: [
    { 
      text: 'Action 1', 
      action: () => console.log('Action 1 clicked'),
      variant: 'secondary'
    },
    { 
      text: 'Action 2', 
      action: 'close',
      variant: 'primary'
    }
  ]
});
```

### Custom Content Modal
Render custom React components inside the modal.

```javascript
const { openModal } = useModal();

openModal({
  type: 'custom',
  title: '