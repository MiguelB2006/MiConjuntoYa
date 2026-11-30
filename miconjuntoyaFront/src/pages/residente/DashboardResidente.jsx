import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, Calendar, Package, Bell } from "lucide-react";

export default function DashboardResidente({ residente }) {
  const [visitas, setVisitas] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [cargando, setCargando] = useState(true);

  const nombreResidente = residente?.nombre || "Residente";
  const torre = residente?.torre || "Sin torre";
  const apartamento = residente?.apartamento || "Sin apto";

  useEffect(() => {
    const cargarDatos = async () => {
      setCargando(true);
      try {
        const [resVisitas, resReservas] = await Promise.all([
          fetch("http://localhost:8080/api/visitas"),
          fetch("http://localhost:8080/api/reservas"),
        ]);

        if (resVisitas.ok) {
          const dataVisitas = await resVisitas.json();
          const misVisitas = Array.isArray(dataVisitas)
            ? dataVisitas.filter((v) => {
                if (residente?.id && v.usuario?.id != null) {
                  return Number(v.usuario.id) === Number(residente.id);
                }
                const mismaTorre =
                  !v.usuario?.torre ||
                  String(v.usuario.torre).toLowerCase() ===
                    String(torre).toLowerCase();
                const mismoApto =
                  !v.usuario?.apartamento ||
                  String(v.usuario.apartamento).toLowerCase() ===
                    String(apartamento).toLowerCase();
                return mismaTorre && mismoApto;
              })
            : [];

          // Ordenar más recientes primero por fechaIngreso o id
          misVisitas.sort((a, b) => {
            if (a.fechaIngreso && b.fechaIngreso) {
              return new Date(b.fechaIngreso) - new Date(a.fechaIngreso);
            }
            return (b.id || 0) - (a.id || 0);
          });

          setVisitas(misVisitas);
        }

        if (resReservas.ok) {
          const dataReservas = await resReservas.json();
          const misReservas = Array.isArray(dataReservas)
            ? dataReservas.filter((r) => {
                if (residente?.id && r.usuario?.id != null) {
                  return Number(r.usuario.id) === Number(residente.id);
                }
                const mismaTorre =
                  !r.torre ||
                  String(r.torre).toLowerCase() === String(torre).toLowerCase();
                const mismoApto =
                  !r.apartamento ||
                  String(r.apartamento).toLowerCase() ===
                    String(apartamento).toLowerCase();
                return mismaTorre && mismoApto;
              })
            : [];
          setReservas(misReservas);
        }
      } catch (err) {
        console.error("Error cargando datos del dashboard de residente:", err);
      } finally {
        setCargando(false);
      }
    };

    cargarDatos();
  }, [residente?.id, torre, apartamento]);

  const formatearHora = (fechaStr) => {
    if (!fechaStr) return "";
    const fecha = new Date(fechaStr);
    if (Number.isNaN(fecha.getTime())) return "";
    return fecha.toLocaleTimeString("es-CO", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      <div>
        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 mb-2">
          Apto {apartamento} - {torre}
        </span>
        <h1 className="text-2xl font-extrabold text-slate-800">
          ¡Hola, {nombreResidente}!
        </h1>
        <p className="text-sm text-slate-500">
          Este es el resumen de tu actividad en el conjunto.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600">
            <Users size={22} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Visitas registradas
            </p>
            <p className="text-2xl font-extrabold text-slate-800">
              {cargando ? "..." : visitas.length}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
            <Calendar size={22} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Próximas reservas
            </p>
            <p className="text-2xl font-extrabold text-slate-800">
              {cargando ? "..." : reservas.length}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="font-bold text-slate-800">
            Alertas y Correspondencia
          </h2>
          <div className="rounded-xl bg-amber-50/70 border border-amber-100 p-4 flex items-start gap-3">
            <Package size={18} className="text-amber-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-slate-800">
                Revisa portería para tu apartamento
              </p>
              <p className="text-xs text-slate-500">
                Apto {apartamento} · {torre}
              </p>
            </div>
          </div>
          <div className="rounded-xl bg-indigo-50/60 border border-indigo-100 p-4 flex items-start gap-3">
            <Bell size={18} className="text-indigo-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-slate-800">
                Avisos generales del conjunto
              </p>
              <p className="text-xs text-slate-500">
                Consulta comunicados activos desde el menú lateral.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-800">Mis Últimas Visitas</h2>
            <Link
              to="/residente/visitas"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Gestionar
            </Link>
          </div>

          {cargando ? (
            <p className="text-sm text-slate-400">Cargando visitas...</p>
          ) : visitas.length === 0 ? (
            <p className="text-sm text-slate-400">
              No hay visitas registradas para este residente.
            </p>
          ) : (
            <div className="space-y-3">
              {visitas.slice(0, 4).map((visita) => {
                const enConjunto = visita.estado === "En conjunto";
                return (
                  <div
                    key={visita.id}
                    className="flex items-center justify-between py-2 border-b border-slate-100 last:border-none"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center">
                        {(visita.nombre || "V").charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          {visita.nombre || "Visitante"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {visita.tipo || "Visita"}
                          {visita.fechaIngreso
                            ? ` · ${formatearHora(visita.fechaIngreso)}`
                            : ""}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                        enConjunto
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {visita.estado || "Registrada"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
