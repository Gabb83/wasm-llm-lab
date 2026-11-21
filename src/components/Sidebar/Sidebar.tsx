import "./Sidebar.css";

function Sidebar() {
  return (
    <aside className="sidebar">
      <div>
        <h2>wasm-llm-lab</h2>
      </div>

      <nav>
        <ul>
          <li><a href="#">Dashboard</a></li>
          <li><a href="#">Laboratório</a></li>
          <li><a href="#">Experimento</a></li>
          <li><a href="#">Configurações</a></li>
        </ul>
      </nav>

      <div className="sidebar-footer">
        <span>status: pronto</span>
      </div>
    </aside>
  );
}

export default Sidebar;