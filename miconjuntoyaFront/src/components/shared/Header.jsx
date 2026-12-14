import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Bell,
  Menu,
  User,
  MessageSquare,
  Package,
  ShieldCheck,
  LogOut,
} from "lucide-react";
import pqrsService from "../../services/pqrsService.jsx";
import { alertaService } from "../../services/alertaService.jsx";

export default function Header({
  menuAbierto,
  setMenuAbierto,
  adminUsuario,
  residenteUsuario,
  onCerrarSesionAdmin,
  onCerrarSesionResidente,
}) {
  const location = useLocation();
  const [menuNotificaciones, setMenuNotificaciones] = useState(false);
  const [menuPerfil, setMenuPerfil] = useState(false);
  const [sinLeer, setSinLeer] = useState(true);
  const [avisos, setAvisos] = useState([]);

  const contenedorRef = useRef(null);
  const esPanelResidente = location.pathname.startsWith("/residente");
  const usuarioActivo = esPanelResidente ? residenteUsuario : adminUsuario;

  useEffect(() => {
    function manejarClicFuera(e) {
      if (contenedorRef.current && !contenedorRef.current.contains(e.target)) {
        setMenuNotificaciones(false);
        setMenuPerfil(false);
      }
    }
    document.addEventListener("mousedown", manejarClicFuera);
    return () => document.removeEventListener("mousedown", manejarClicFuera);
  }, []);

  useEffect(() => {
    let activo = true;

    async function cargarAvisos() {
      try {
        const [pqrsData, alertasData] = await Promise.all([
          pqrsService.obtenerPqrs().catch(() => []),
          alertaService.obtenerAlertas().catch(() => []),
        ]);

        if (!activo) return;

        const listaPqrs = Array.isArray(pqrsData) ? pqrsData : [];
        const pendientesPqrs = listaPqrs.filter(
          (item) => String(item.estado || "").toLowerCase() !== "resuelto",
        );

        const listaAlertas = Array.isArray(alertasData) ? alertasData : [];
        const alertasPendientes = listaAlertas.filter((item) => {
          const yaEntregado =
            Boolean(item.leida) ||
            Boolean(item.entregado) ||
            String(item.estado || "").toLowerCase() === "entregado";
          return !yaEntregado;
        });

        const combinados = [
          ...pendientesPqrs.slice(0, 3).map((p) => ({
            id: `pqrs-${p.id}`,
            titulo: p.asunto || "PQRS pendiente",
            subtitulo: `Estado: ${p.estado || "Pendiente"}`,
            ruta: esPanelResidente ? "/residente/pqrs" : "/pqrs",
            tipo: "pqrs",
          })),
          ...alertasPendientes.slice(0, 2).map((a) => ({
            id: `alerta-${a.id}`,
            titulo:
              a.descripcion ||
              a.tipo ||
              a.asunto ||
              "Alerta de correspondencia",
            subtitulo: "Paquete o correspondencia pendiente",
            ruta: esPanelResidente ? "/residente" : "/alertas",
            tipo: "alerta",
          })),
        ];

        setAvisos(combinados);
      } catch {
        if (activo) setAvisos([]);
      }
    }

    cargarAvisos();
  }, [esPanelResidente, location.pathname]);

  const toggleNotificaciones = () => {
    setMenuNotificaciones((prev) => {
      const siguiente = !prev;
      if (siguiente) setSinLeer(false);
      return siguiente;
    });
    setMenuPerfil(false);
  };

  const togglePerfil = () => {
    setMenuPerfil((prev) => !prev);
    setMenuNotificaciones(false);
  };

  const handleCerrarSesion = () => {
    setMenuPerfil(false);
    if (esPanelResidente) {
      if (typeof onCerrarSesionResidente === "function") {
        onCerrarSesionResidente();
      }
    } else if (typeof onCerrarSesionAdmin === "function") {
      onCerrarSesionAdmin();
    }
  };

  return (
    <header
      ref={contenedorRef}
      className="h-20 bg-white border-b border-slate-200 px-6 lg:px-10 flex items-center justify-between shrink-0 relative z-30"
    >
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => setMenuAbierto(!menuAbierto)}
          className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
          aria-label="Alternar menú"
        >
          <Menu size={22} />
        </button>
        <h2 className="text-lg font-bold text-slate-700">Panel de Control</h2>
      </div>

      <div className="flex items-center gap-3">
        {/* --- BOTÓN CAMPANITA --- */}
        <div className="relative">
          <button
            type="button"
            onClick={toggleNotificaciones}
            className="relative p-2.5 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Notificaciones"
          >
            <Bell size={20} />
            {sinLeer && avisos.length > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500" />
            )}
          </button>

          {menuNotificaciones && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-40">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
                <span className="font-bold text-sm text-slate-800">
                  Notificaciones ({avisos.length})
                </span>
                <Link
                  to={esPanelResidente ? "/residente/pqrs" : "/pqrs"}
                  onClick={() => setMenuNotificaciones(false)}
                  className="text-xs font-semibold text-indigo-600 hover:underline"
                >
                  Ver PQRS
                </Link>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {avisos.length === 0 ? (
                  <p className="p-4 text-xs text-slate-400 text-center">
                    No tienes avisos pendientes.
                  </p>
                ) : (
                  avisos.map((aviso) => (
                    <Link
                      key={aviso.id}
                      to={aviso.ruta}
                      onClick={() => setMenuNotificaciones(false)}
                      className="flex items-start gap-3 p-3.5 hover:bg-slate-50 transition-colors"
                    >
                      <div className="mt-0.5 text-indigo-600 shrink-0">
                        {aviso.tipo === "pqrs" ? (
                          <MessageSquare size={16} />
                        ) : (
                          <Package size={16} />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-700 truncate">
                          {aviso.titulo}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {aviso.subtitulo}
                        </p>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* --- BOTÓN PERFIL --- */}
        <div className="relative">
          <button
            type="button"
            onClick={togglePerfil}
            className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 hover:bg-indigo-100 flex items-center justify-center transition-colors"
            aria-label="Perfil de usuario"
          >
            <User size={19} />
          </button>

          {menuPerfil && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-40">
              <div className="p-4 border-b border-slate-100 bg-slate-50/60">
                <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm">
                  <ShieldCheck size={17} />
                  <span>
                    {esPanelResidente ? "Residente" : "Administrador"}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 truncate">
                  {usuarioActivo?.nombre || "MiConjuntoYa · Sesión activa"}
                </p>
              </div>

              <div className="p-2 space-y-1">
                <Link
                  to={esPanelResidente ? "/" : "/residente"}
                  onClick={() => setMenuPerfil(false)}
                  className="block w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  {esPanelResidente
                    ? "Cambiar a Panel Administrador"
                    : "Cambiar a Panel Residente"}
                </Link>

                <button
                  type="button"
                  onClick={handleCerrarSesion}
                  className="w-full flex items-center gap-2 text-left px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                >
                  <LogOut size={14} />
                  <span>Cerrar sesión</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
