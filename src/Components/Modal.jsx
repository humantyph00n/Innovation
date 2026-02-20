
// React imports
import { useCallback } from 'react';

// Context imports
import { useModalContext } from '../Context/ModalContext';

// Styles
import './Modal.css';

export default function Modal() {
  const { activeModal, closeModal } = useModalContext();

  // Handle overlay click
  const handleOverlayClick = useCallback((e) => {
    if (e.target === e.currentTarget && activeModal?.closeOnOverlay) {
      closeModal(activeModal.id);
    }
  }, [activeModal, closeModal]);

  // Handle close button click
  const handleClose = useCallback(() => {
    if (activeModal) {
      closeModal(activeModal.id);
    }
  }, [activeModal, closeModal]);

  // Handle form submission
  const handleFormSubmit = useCallback(async (e) => {
    e?.preventDefault();
    
    if (!activeModal?.onSubmit) return;

    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    
    try {
      const result = await activeModal.onSubmit(data);
      if (result?.success) {
        handleClose();
      }
    } catch (error) {
      console.error('Form submission error:', error);
    }
  }, [activeModal, handleClose]);

  // Handle button actions
  const handleButtonClick = useCallback(async (button) => {
    switch (button.action) {
      case 'close':
        handleClose();
        return;

      case 'submit':
        const form = document.getElementById('modal-form');
        if (form) {
          form.requestSubmit();
        }
        return;

      default:
        if (typeof button.action === 'function') {
          button.action();
          return;
        }
        if (typeof button.action === 'string' && activeModal?.onSubmit) {
          // Handle custom string actions by calling onSubmit with the action
          const formData = new FormData();
          try {
            const result = await activeModal.onSubmit(formData, button.action);

            if (result?.success) {
              handleClose();
            }
          } catch (error) {
            console.error('Custom action error:', error);
          }
        }
      }
  }, [handleClose, activeModal]);

  // Render form field
  const renderFormField = (field) => {
    return (
      <div key={field.name} className="modal-field">
        {field.label && (
          <label htmlFor={field.name} className="modal-field-label">
            {field.label}
          </label>
        )}
        
        {field.type === 'textarea' ? (
          <textarea
            id={field.name}
            name={field.name}
            placeholder={field.placeholder}
            className="modal-input"
            rows={field.rows || 4}
            required={field.required}
            defaultValue={field.defaultValue || ''}
          />
        ) : (
          <input
            type={field.type || 'text'}
            id={field.name}
            name={field.name}
            placeholder={field.placeholder}
            className="modal-input"
            required={field.required}
            defaultValue={field.defaultValue || ''}
            min={field.min}
            max={field.max}
            minLength={field.minLength}
            maxLength={field.maxLength}
          />
        )}
      </div>
    );
  };

  // Render modal content based on type
  const renderModalContent = () => {
    if (!activeModal) return null;

    switch (activeModal.type) {
      case 'message':
        return (
          <div className="modal-message">
            {activeModal.content}
          </div>
        );
      
      case 'form':
        return (
          <form id="modal-form" onSubmit={handleFormSubmit} className="modal-form">
            {activeModal.fields?.map(field => renderFormField(field))}
          </form>
        );
      
      case 'custom':
        return activeModal.render ? activeModal.render() : null;
      
      default:
        return null;
    }
  };

  // Render buttons
  const renderButtons = () => {
    const buttons = activeModal?.buttons || [];
    
    if (buttons.length === 0) return null;
    
    return (
      <div className="modal-buttons">
        {buttons.map((button, index) => (
          <button
            key={index}
            className={`modal-button modal-button-${button.variant || 'secondary'}`}
            onClick={() => handleButtonClick(button)}
            type={button.action === 'submit' ? 'submit' : 'button'}
          >
            {button.text}
          </button>
        ))}
      </div>
    );
  };

  // Don't render if no active modal
  if (!activeModal) return null;

  const modalSizeClass = `modal-size-${activeModal.size || 'medium'}`;
  const modalThemeClass = activeModal.theme ? `modal-theme-${activeModal.theme}` : '';

  return (
    <div className={`modal ${modalSizeClass} ${modalThemeClass}`}>
      <div className="modal-overlay" onClick={handleOverlayClick}></div>
      <div className="modal-content">
        {activeModal.showCloseButton && (
          <button
            onClick={handleClose}
            className="modal-close"
            aria-label="Close modal"
          >
            ×
          </button>
        )}
        
        {activeModal.title && (
          <h2 className="modal-title">{activeModal.title}</h2>
        )}
        
        {renderModalContent()}
        
        {renderButtons()}
      </div>
    </div>
  );
}