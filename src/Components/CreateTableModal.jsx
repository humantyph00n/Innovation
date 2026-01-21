
import { useCreateTable } from "../Hooks/useCreateTable";

function CreateTableModal({ setIsModalOpen }) {
  const { formRef, handleSubmit } = useCreateTable();

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  const handleClose = (e) => {
    e?.preventDefault();
    setIsModalOpen(false);
  };

  return (
    <div id="createTableModal" className="modal">
      <div className="modal-overlay" onClick={handleOverlayClick}></div>
      <div className="modal-content">
        <button onClick={handleClose} className="modal-close" aria-label="Close table creation">×</button>
        <h2>Create New Table</h2>
        <input type="text" id="tableName" placeholder="Enter table name" className="input-field" required minLength="6" />
        <div className="modal-buttons">
          <button type="submit" className="btn btn-primary">Create Table</button>
        </div>
      </div>
    </div>
  );
}

export default CreateTableModal;