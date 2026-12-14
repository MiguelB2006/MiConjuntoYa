import { useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import Sidebar from "./components/admin/Sidebar";
import Header from "./components/shared/Header";
import Dashboard from "./pages/admin/Dashboard";
import Residentes from "./pages/admin/Residentes";
import Visitantes from "./pages/admin/Visitantes";
import PQRS from "./pages/admin/PQRS";
import ZonasComunes from "./pages/admin/ZonasComunes";
import Comunicados from "./pages/admin/Comunicados";
import AlertasCorrespondencia from "./pages/admin/AlertasCorrespondencia";
import LoginAdmin from "./pages/admin/LoginAdmin";

import SidebarResidente from "./components/residente/SidebarResidente";
import DashboardResidente from "./pages/residente/DashboardResidente";
import ComunicadosResidente from "./pages/residente/ComunicadosResidente";
import MisAlertas from "./pages/residente/MisAlertas";
import MisVisitas from "./pages/residente/MisVisitas";
import MisReservas from "./pages/residente/MisReservas";
import MisPQRS from "./pages/residente/MisPQRS";
import LoginResidente from "./pages/residente/LoginResidente";

import usuarioService from "./services/usuarioService.jsx";

function AppContent() {
  const location = useLocation();
  const [menuAbierto, setMenuAbierto] = useState(true);
  const [adminAutenticado, setAdminAutenticado] = useState(null);
  const [residenteAutenticado, setResidenteAutenticado] = useState(null);
  useEffect(() => {
    usuarioService.cerrarSesionAdmin();
    usuarioService.cerrarSesionResidente();
  }, []);

  useEffect(() => {
    const enRutaResidente = location.pathname.startsWith("/residente");

    if (enRutaResidente && adminAutenticado) {
      usuarioService.cerrarSesionAdmin();
      setAdminAutenticado(null);
    } else if (!enRutaResidente && residenteAutenticado) {
      usuarioService.cerrarSesionResidente();
      setResidenteAutenticado(null);
    }
  }, [location.pathname, adminAutenticado, residenteAutenticado]);

  const handleLoginAdminSuccess = (admin) => {
    usuarioService.cerrarSesionResidente();
    setResidenteAutenticado(null);
    setAdminAutenticado(admin);
  };

  const handleLoginResidenteSuccess = (residente) => {
    usuarioService.cerrarSesionAdmin();
    setAdminAutenticado(null);
    setResidenteAutenticado(residente);
  };

  const handleCerrarSesionAdmin = () => {
    usuarioService.cerrarSesionAdmin();
    setAdminAutenticado(null);
  };

  const handleCerrarSesionResidente = () => {
    usuarioService.cerrarSesionResidente();
    setResidenteAutenticado(null);
  };

  return (
    <Routes>
      {/* --- PANEL DE RESIDENTE --- */}
      <Route
        path="/residente/*"
        element={
          !residenteAutenticado ? (
            <LoginResidente onLoginSuccess={handleLoginResidenteSuccess} />
          ) : (
            <div className="flex h-screen w-screen bg-slate-50 font-sans overflow-hidden">
              <SidebarResidente
                menuAbierto={menuAbierto}
                residente={residenteAutenticado}
              />

              <main className="flex-1 min-w-0 flex flex-col h-screen overflow-hidden">
                <Header
                  menuAbierto={menuAbierto}
                  setMenuAbierto={setMenuAbierto}
                  residenteUsuario={residenteAutenticado}
                  onCerrarSesionResidente={handleCerrarSesionResidente}
                />

                <Routes>
                  <Route
                    index
                    element={
                      <DashboardResidente residente={residenteAutenticado} />
                    }
                  />
                  <Route
                    path="comunicados"
                    element={
                      <ComunicadosResidente residente={residenteAutenticado} />
                    }
                  />
                  <Route
                    path="alertas"
                    element={<MisAlertas residente={residenteAutenticado} />}
                  />
                  <Route
                    path="visitas"
                    element={<MisVisitas residente={residenteAutenticado} />}
                  />
                  <Route
                    path="reservas"
                    element={<MisReservas residente={residenteAutenticado} />}
                  />
                  <Route
                    path="pqrs"
                    element={<MisPQRS residente={residenteAutenticado} />}
                  />
                </Routes>
              </main>
            </div>
          )
        }
      />

      {/* --- PANEL DE ADMINISTRADOR --- */}
      <Route
        path="/*"
        element={
          !adminAutenticado ? (
            <LoginAdmin onLoginSuccess={handleLoginAdminSuccess} />
          ) : (
            <div className="flex h-screen w-screen bg-slate-100 font-sans overflow-hidden">
              <Sidebar menuAbierto={menuAbierto} />

              <main className="flex-1 min-w-0 flex flex-col h-screen overflow-hidden">
                <Header
                  menuAbierto={menuAbierto}
                  setMenuAbierto={setMenuAbierto}
                  adminUsuario={adminAutenticado}
                  onCerrarSesionAdmin={handleCerrarSesionAdmin}
                />

                <Routes>
                  <Route index element={<Dashboard />} />
                  <Route path="residentes" element={<Residentes />} />
                  <Route path="visitantes" element={<Visitantes />} />
                  <Route path="pqrs" element={<PQRS />} />
                  <Route path="zonas" element={<ZonasComunes />} />
                  <Route path="comunicados" element={<Comunicados />} />
                  <Route path="alertas" element={<AlertasCorrespondencia />} />
                </Routes>
              </main>
            </div>
          )
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
