import { useAuth } from "../Context/AuthContext";
import { useModal } from "../Hooks/useModal";
import { useCreateTable } from "../Hooks/useCreateTable";
import Background from "../Components/Background";
import Header from "../Components/Header";
import TableList from "../Components/TableList";

import "./Lobby.css";

function Lobby() {
  const { logout } = useAuth();
  const { showForm } = useModal();
  const { handleSubmit } = useCreateTable();

  const openCreateTableModal = () => {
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
        }
      ],
      async (formData) => {
        // Use the existing handleSubmit from useCreateTable hook
        const result = await handleSubmit({
          preventDefault: () => {},
          target: { tableName: { value: formData.tableName } }
        });
        return { success: true };
      },
      {
        buttons: [
          { text: 'Cancel', action: 'close', variant: 'secondary' },
          { text: 'Create Table', action: 'submit', variant: 'primary' }
        ]
      }
    );
  };

  return (
    <>
      <Background />
      <div className="UI">
      <Header onLogout={logout}/>
        <div className="lobby-content">
          <div className="welcome-card">
            <div className="section-header">
              <h1>Open tables</h1>
              <button onClick={openCreateTableModal} id="openModal" className="btn-icon-plus" aria-label="Create new table">
                <span className="plus-icon">+</span>
              </button>
            </div>
            <TableList />
          </div>
        </div>
      </div>
    </>
  );
}

export default Lobby;