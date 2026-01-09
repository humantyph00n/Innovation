import { createContext, useState, useContext, useCallback } from 'react';

const ModalContext = createContext(null);

export const useModalContext = () => {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('useModalContext must be used within ModalProvider');
  }
  return context;
};

export const ModalProvider = ({ children }) => {
  const [modals, setModals] = useState([]);
  const [activeModal, setActiveModal] = useState(null);

  // Generate unique modal ID
  const generateModalId = () => {
    return `modal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  };

  // Open a new modal
  const openModal = useCallback((config) => {
    const modalId = generateModalId();
    const modalConfig = {
      ...config,
      id: modalId,
      isOpen: true,
      closeOnOverlay: config.closeOnOverlay !== false, // Default true
      showCloseButton: config.showCloseButton !== false, // Default true
      size: config.size || 'medium',
    };

    setModals(prev => [...prev, modalConfig]);
    setActiveModal(modalConfig);
    
    return modalId;
  }, []);

  // Close a specific modal
  const closeModal = useCallback((modalId) => {
    if (!modalId && activeModal) {
      modalId = activeModal.id;
    }
    
    setModals(prev => prev.filter(modal => modal.id !== modalId));
    
    // Update active modal if it was closed
    if (activeModal?.id === modalId) {
      const remainingModals = modals.filter(modal => modal.id !== modalId);
      setActiveModal(remainingModals[remainingModals.length - 1] || null);
    }
  }, [activeModal, modals]);

  // Close all modals
  const closeAllModals = useCallback(() => {
    setModals([]);
    setActiveModal(null);
  }, []);

  // Update modal configuration
  const updateModal = useCallback((modalId, updates) => {
    setModals(prev => prev.map(modal => 
      modal.id === modalId 
        ? { ...modal, ...updates }
        : modal
    ));
    
    if (activeModal?.id === modalId) {
      setActiveModal(prev => ({ ...prev, ...updates }));
    }
  }, [activeModal]);

  // Check if any modal is open
  const isModalOpen = modals.length > 0;

  const value = {
    modals,
    activeModal,
    openModal,
    closeModal,
    closeAllModals,
    updateModal,
    isModalOpen,
  };

  return (
    <ModalContext.Provider value={value}>
      {children}
    </ModalContext.Provider>
  );
};