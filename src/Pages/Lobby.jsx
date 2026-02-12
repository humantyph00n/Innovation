// Custom components
import Background from "../Components/Background";
import UI from "../Components/UI";
import Header from "../Components/Header";
import JoinedTables from "../Components/JoinedTables";
import OpenTables from "../Components/OpenTables";

// Custom hooks
// import { useGameData } from '../Hooks/useGameData';
import { useTableData } from '../Hooks/useTableData';

// Styles
import "./Lobby.css";

function Lobby() {
  // const { games } = useGameData();
  const { tables } = useTableData();

  return (
    <>
      <Background />
      <UI>
        <Header />
        <div className="lobby-content">
          <div className="section-header">
            <h1>Awaiting actions</h1>
          </div>
        </div>
        <div className="lobby-content">
          <div className="section-header">
            <h1>Active games</h1>
          </div>
        </div>
        <JoinedTables tables={tables} />
        <OpenTables tables={tables} />
      </UI>
    </>
  );
}

export default Lobby;