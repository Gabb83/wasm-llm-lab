
import { BrowserRouter, Routes, Route, } from "react-router-dom";
import MainLayout from "./components/layouts/MainLayout";
import Dashboard from "./pages/configuracoes/Configuracoes";
import Laboratorio from "./pages/laboratorio/Laboratorio";
import Experimentos from "./pages/experimento/Experimento";
import Configuracoes from "./pages/configuracoes/Configuracoes";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/laboratorio" element={<Laboratorio />} />
          <Route path="/experimentos" element={<Experimentos />} />
          <Route path="/configuracoes" element={<Configuracoes />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
