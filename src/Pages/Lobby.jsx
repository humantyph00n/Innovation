// Custom components
import Background from "../Components/Background";
import UI from "../Components/UI";
import Header from "../Components/Header";
import AwaitingActions from "../Components/AwaitingActions";
import ActiveGames from "../Components/ActiveGames";
import JoinedTables from "../Components/JoinedTables";
import OpenTables from "../Components/OpenTables";

// Custom hooks
import { useLobbyData } from '../Hooks/useLobbyData'

// Styles
import "./Lobby.css";

function Lobby() {
  const { tables, games } = useLobbyData();

  return (
    <>
      <Background />
      <UI>
        <Header />
        <AwaitingActions games={games} />
        <ActiveGames games={games} />
        <JoinedTables tables={tables} />
        <OpenTables tables={tables} />
      </UI>
    </>
  );
}

export default Lobby;