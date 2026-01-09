import { useCallback, useMemo } from 'react';
import { useModalContext } from '../Context/ModalContext';

export const useModal = () => {
  const { 
    activeModal, 
    openModal: contextOpenModal, 
    closeModal: contextCloseModal,
    updateModal: contextUpdateModal,
    isModalOpen 
  } = useModalContext();

  // Open modal with configuration
  const openModal = useCallback((config) => {
    return contextOpenModal(config);
  }, [contextOpenModal]);

  // Close current modal
  const closeModal = useCallback(() => {
    if (activeModal) {
      contextCloseModal(activeModal.id);
    }
  }, [activeModal, contextCloseModal]);

  // Update current modal
  const updateModal = useCallback((updates) => {
    if (activeModal) {
      contextUpdateModal(activeModal.id, updates);
    }
  }, [activeModal, contextUpdateModal]);

  // Helper functions for common modal types
  const showMessage = useCallback((title, content, options = {}) => {
    return openModal({
      type: 'message',
      title,
      content,
      buttons: options.buttons || [
        { text: 'OK', action: 'close', variant: 'primary' }
      ],
      autoClose: options.autoClose,
      ...options
    });
  }, [openModal]);

  const showConfirm = useCallback((title, content, onConfirm, options = {}) => {
    return openModal({
      type: 'message',
      title,
      content,
      buttons: [
        { text: options.cancelText || 'Cancel', action: 'close', variant: 'secondary' },
        { 
          text: options.confirmText || 'Confirm', 
          action: () => {
            onConfirm();
            closeModal();
          },
          variant: options.confirmVariant || 'primary' 
        }
      ],
      ...options
    });
  }, [openModal, closeModal]);

  const showForm = useCallback((title, fields, onSubmit, options = {}) => {
    return openModal({
      type: 'form',
      title,
      fields,
      onSubmit,
      buttons: options.buttons || [
        { text: 'Cancel', action: 'close', variant: 'secondary' },
        { text: 'Submit', action: 'submit', variant: 'primary' }
      ],
      ...options
    });
  }, [openModal]);

  const showError = useCallback((title, message, options = {}) => {
    return openModal({
      type: 'message',
      title: title || 'Error',
      content: message,
      theme: 'error',
      buttons: [
        { text: 'OK', action: 'close', variant: 'primary' }
      ],
      ...options
    });
  }, [openModal]);

  const showSuccess = useCallback((title, message, options = {}) => {
    return openModal({
      type: 'message',
      title: title || 'Success',
      content: message,
      theme: 'success',
      buttons: [
        { text: 'OK', action: 'close', variant: 'primary' }
      ],
      ...options
    });
  }, [openModal]);

  // Return modal state and functions
  return useMemo(() => ({
    // State
    isOpen: isModalOpen,
    modalConfig: activeModal,
    
    // Core functions
    openModal,
    closeModal,
    updateModal,
    
    // Helper functions
    showMessage,
    showConfirm,
    showForm,
    showError,
    showSuccess,
  }), [
    isModalOpen,
    activeModal,
    openModal,
    closeModal,
    updateModal,
    showMessage,
    showConfirm,
    showForm,
    showError,
    showSuccess,
  ]);
};