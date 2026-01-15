import "./Table.css";

export default function Table({ tableName, tableID, onClick }) {
  return (
    <div className="table" onClick={onClick}>
      <div className="table-content">
        <h3 className="table-name">{tableName}</h3>
        <h3 className="table-id">ID: {tableID}</h3>
      </div>
    </div>
  );
}