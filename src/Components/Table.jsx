import "./Table.css";

import { useOpenTableModal } from "../Hooks/useOpenTableModal";

export default function Table({ tableName, tableID, onClick }) {
  const { openTableModal } = useOpenTableModal();

  const handleClick = () => {
    openTableModal(tableID);
  };

  return (
    <div className="table" onClick={handleClick}>
      <div className="table-content">
        <h3 className="table-name">{tableName}</h3>
        <h3 className="table-id">ID: {tableID}</h3>
      </div>
    </div>
  );
}