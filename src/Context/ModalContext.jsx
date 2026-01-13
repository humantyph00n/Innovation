// React imports
import { createContext, useContext, useRef, useState, useEffect, useCallback, useMemo } from 'react';

const ModalContext = createContext(null);

export const useModalContext = () => {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('useModalContext must be used within ModalProvider');
  }
  return context;
};

export const ModalProvider = ({ children }) => {
  const timeoutRefs = useRef({});
  const [modals, setModals] = useState([]);
  const [activeModal, setActiveModal] = useState(null);

  // Generate unique modal ID
  const generateModalId = () => {
    return `modal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  };

  // Clear all timeouts when component unmounts
  useEffect(() => {
    return () => {
      // Clean up all timeouts on unmount
      Object.values(timeoutRefs.current).forEach(clearTimeout);
    };
  }, []);

  // Close a specific modal
  const closeModal = useCallback((modalId) => {
    if (!modalId && activeModal) {
      modalId = activeModal.id;
    }

    // Clear any pending timeout for this modal
    if (timeoutRefs.current[modalId]) {
      clearTimeout(timeoutRefs.current[modalId]);
      delete timeoutRefs.current[modalId];
    }

    // Update both modals and activeModal together
    setModals(prev => {
      const filtered = prev.filter(modal => modal.id !== modalId);

      // Also update activeModal if needed
      setActiveModal(currentActive => {
        if (currentActive?.id === modalId) {
          return filtered.length > 0 ? filtered[filtered.length - 1] : null;
        }
        return currentActive;
      });

      return filtered;
    });
  }, []); // No dependencies to avoid stale closures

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
    
    // Set up auto-close if specified
    if (config.autoClose) {
      const timeoutId = setTimeout(() => {
        closeModal(modalId);
        // Clean up the timeout reference
        delete timeoutRefs.current[modalId];
      }, config.autoClose);
      
      // Store the timeout ID so we can clear it if needed
      timeoutRefs.current[modalId] = timeoutId;
    }
    
    return modalId;
  }, [closeModal]);

  // Update modal configuration
  const updateModal = useCallback((modalId, updates) => {
    setModals(prev => 
      prev.map(modal => 
        modal.id === modalId ? { ...modal, ...updates } : modal
      )
    );
    
    if (activeModal?.id === modalId) {
      setActiveModal(prev => ({ ...prev, ...updates }));
    }
  }, [activeModal]);

  const isModalOpen = useCallback((modalId) => {
    return modals.some(modal => modal.id === modalId);
  }, [modals]);

  const value = useMemo(() => ({
    activeModal,
    openModal,
    closeModal,
    updateModal,
    isModalOpen,
  }), [activeModal, openModal, closeModal, updateModal, isModalOpen]);

  return (
    <ModalContext.Provider value={value}>
      {children}
    </ModalContext.Provider>
  );
};