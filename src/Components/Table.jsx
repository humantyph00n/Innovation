import "./Table.css";

function Table({ tableName, tableID, tableHook }) {
  const onClickAction = tableHook();

  const handleClick = () => {
    // Get the first (and typically only) function from the onClick hook
    const onClickFunction = Object.values(onClickAction)[0];
    onClickFunction(tableID);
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

export default Table;