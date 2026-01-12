import "./List.css";

function List({ children }) {
  return (
    <div className="list">
      {children}
    </div>
  );
}

export default List;