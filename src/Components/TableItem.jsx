import "./TableItem.css";

function TableItem({ tableName, tableID, onClick }) {
  return (
    <>
      <div className="table-item" onClick={onClick}>
        <div className="table-item-content">
          <h3 className="table-name">{tableName}</h3>
          <p className="table-id">ID: {tableID}</p>
        </div>
      </div>
    </>
  );
}

export default TableItem;