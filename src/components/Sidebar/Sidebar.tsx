import { NavLink } from "react-router-dom";
import "./Sidebar.css";

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>wasm-llm-lab</h2>
      </div>

      <nav className="sidebar-nav">
        <ul>
          <li><NavLink to="/">Dashboard</NavLink></li>
          <li><NavLink to="/laboratorio">Laboratório</NavLink></li>
          <li><NavLink to="/experimentos">Experimentos</NavLink></li>
          <li><NavLink to="/configuracoes">Configurações</NavLink></li>
        </ul>
      </nav>

      <div className="sidebar-footer">
        <span>Status: pronto</span>
      </div>
    </aside>
  );
}

export default Sidebar;