import ReactDom from "react-dom/client";

import Lobby from "../components/Lobby.jsx";
import "../styles.css";

const root = ReactDom.createRoot(document.getElementById("root"));
root.render(<Lobby />);