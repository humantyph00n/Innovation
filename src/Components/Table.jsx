import "./Table.css";

import { useOpenTableModal } from "../Hooks/useOpenTableModal";
import { useJoinedTableModal } from "../Hooks/useJoinedTableModal";

export default function Table({ tableName, tableID, onClick, isJoined = false }) {
  const { openTableModal } = useOpenTableModal();
  const { joinedTableModal } = useJoinedTableModal();

  const handleClick = () => {
    if (isJoined) {
      joinedTableModal(tableID);
    } else {
      openTableModal(tableID);
    }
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