import { Link, useLocation } from "react-router-dom";
import {
  Home,
  Users,
  Calendar,
  MessageSquare,
  Megaphone,
  Bell,
} from "lucide-react";

export default function SidebarResidente({ menuAbierto, residente }) {
  const location = useLocation();

  const nombre = residente?.nombre || "Residente";
  const torre = residente?.torre || "Sin torre";
  const apartamento = residente?.apartamento || "Sin apto";
  const inicial = nombre.trim().charAt(0).toUpperCase() || "R";

  const items = [
    { to: "/residente", label: "Mi Apartamento", icon: Home },
    { to: "/residente/visitas", label: "Mis Visitas", icon: Users },
    { to: "/residente/reservas", label: "Mis Reservas", icon: Calendar },
    { to: "/residente/pqrs", label: "Mis PQRS", icon: MessageSquare },
    { to: "/residente/comunicados", label: "Comunicados", icon: Megaphone },
    { to: "/residente/alertas", label: "Mis Alertas", icon: Bell },
  ];

  return (
    <aside
      className={`${
        menuAbierto ? "w-64" : "w-20"
      } h-screen bg-[#0b1120] text-slate-300 flex flex-col justify-between transition-all duration-200 shrink-0`}
    >
      <div className="p-4 space-y-6">
        <div className="px-2 pt-1">
          <span className="text-xl font-extrabold tracking-tight text-white">
            MiConjunto<span className="text-indigo-400">Ya</span>
          </span>
        </div>

        <nav className="space-y-1">
          {items.map(({ to, label, icon: Icon }) => {
            const activo =
              to === "/residente"
                ? location.pathname === "/residente" ||
                  location.pathname === "/residente/"
                : location.pathname.startsWith(to);

            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  activo
                    ? "bg-indigo-600 text-white"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                }`}
              >
                <Icon size={18} className="shrink-0" />
                {menuAbierto && <span className="truncate">{label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Pie inferior con datos del residente autenticado */}
      <div className="p-4 border-t border-slate-800/80 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-indigo-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
          {inicial}
        </div>
        {menuAbierto && (
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">{nombre}</p>
            <p className="text-[11px] text-slate-400 truncate">
              Apto {apartamento} - {torre}
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
