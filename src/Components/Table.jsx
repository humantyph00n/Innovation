import "./Table.css";

export default function Table({ tableName, tableID, onClick }) {
  return (
    <div className="table" onClick={onClick}>
      <div className="table-content">
        <h3 className="table-name">{tableName}</h3>
        <p className="table-id">ID: {tableID}</p>
      </div>
    </div>
  );
}