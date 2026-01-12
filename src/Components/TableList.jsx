
import { useTableData } from '../Hooks/useTableData';
import List from "./List";
import Table from "./Table";

function TableList() {
  const { tables } = useTableData();

  return (
    <List>
      {tables.length > 0 ? (
        tables.map((table, index) => <Table key={table.tableID} tableID={table.tableID} tableName={table.tableName} />)
      ) : (
        <div className="no-tables-message">No open tables available.</div>
      )}
    </List>
  );
}

export default TableList;