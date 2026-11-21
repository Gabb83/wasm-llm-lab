import Sidebar from "./components/Sidebar/Sidebar";
import "./App.css";

function App() {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <h1>Área Principal</h1>
        <p>Conteúdo do laboratório aqui.</p>
      </main>
    </div>
  );
}

export default App;