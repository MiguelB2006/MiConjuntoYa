import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, MessageSquare, Calendar, Plus } from "lucide-react";

const API_VISITAS = "http://localhost:8080/api/visitas";
const API_PQRS = "http://localhost:8080/api/pqrs";
const API_RESERVAS = "http://localhost:8080/api/reservas";

export default function Dashboard() {
  const [visitas, setVisitas] = useState([]);
  const [pqrsList, setPqrsList] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarResumen = async () => {
      setCargando(true);
      try {
        const [resVisitas, resPqrs, resReservas] = await Promise.all([
          fetch(API_VISITAS).catch(() => null),
          fetch(API_PQRS).catch(() => null),
          fetch(API_RESERVAS).catch(() => null),
        ]);

        if (resVisitas && resVisitas.ok) {
          const dataV = await resVisitas.json();
          const listaV = Array.isArray(dataV) ? dataV : [];
          listaV.sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
          setVisitas(listaV);
        }

        if (resPqrs && resPqrs.ok) {
          const dataP = await resPqrs.json();
          const listaP = Array.isArray(dataP) ? dataP : [];
          listaP.sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
          setPqrsList(listaP);
        }

        if (resReservas && resReservas.ok) {
          const dataR = await resReservas.json();
          const listaR = Array.isArray(dataR) ? dataR : [];
          listaR.sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
          setReservas(listaR);
        }
      } catch (error) {
        console.error("Error cargando resumen del dashboard:", error);
      } finally {
        setCargando(false);
      }
    };

    cargarResumen();
  }, []);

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
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 bg-slate-50 h-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-slate-800">
            ¡Hola, admin!
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Este es el resumen de tu conjunto para hoy.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/visitantes"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-colors"
          >
            <Plus size={16} />
            <span>Nuevo Visitante</span>
          </Link>
          <Link
            to="/pqrs"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-indigo-600 text-sm font-bold transition-colors"
          >
            Revisar PQRS
          </Link>
        </div>
      </div>

      {/* Tarjetas de métricas superiores */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm">
          <div className="p-3.5 rounded-xl bg-indigo-50 text-indigo-600">
            <Users size={22} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              VISITANTES HOY
            </p>
            <p className="text-2xl font-extrabold text-slate-800">
              {cargando ? "..." : visitas.length}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm">
          <div className="p-3.5 rounded-xl bg-rose-50 text-rose-500">
            <MessageSquare size={22} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              QUEJAS (PQRS)
            </p>
            <p className="text-2xl font-extrabold text-slate-800">
              {cargando ? "..." : pqrsList.length}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm">
          <div className="p-3.5 rounded-xl bg-amber-50 text-amber-500">
            <Calendar size={22} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              RESERVAS
            </p>
            <p className="text-2xl font-extrabold text-slate-800">
              {cargando ? "..." : reservas.length}
            </p>
          </div>
        </div>
      </div>

      {/* Listas de detalle inferiores */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Últimos ingresos */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-800">Últimos Ingresos</h2>
            <Link
              to="/visitantes"
              className="text-xs font-bold text-indigo-600 hover:underline"
            >
              Ver todos
            </Link>
          </div>

          {cargando ? (
            <p className="text-sm text-slate-400">Cargando ingresos...</p>
          ) : visitas.length === 0 ? (
            <p className="text-sm text-slate-400">
              No hay ingresos registrados.
            </p>
          ) : (
            <div className="space-y-3">
              {visitas.slice(0, 5).map((v) => {
                const enConjunto = v.estado === "En conjunto";
                return (
                  <div
                    key={v.id}
                    className="flex items-center justify-between py-2 border-b border-slate-100 last:border-none"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 font-bold text-sm flex items-center justify-center">
                        {(v.nombre || "V").charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">
                          {v.nombre || "Visitante"}
                        </p>
                        <p className="text-xs text-slate-500">
                          Apto {v.usuario?.apartamento || v.apartamento || "-"}{" "}
                          · {v.tipo || "Visita"}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      {v.fechaIngreso && (
                        <p className="text-[11px] text-slate-400 mb-1">
                          {formatearHora(v.fechaIngreso)}
                        </p>
                      )}
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          enConjunto
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {v.estado || "Programada"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* PQRS / Quejas */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-slate-800">
                PQRS / Quejas
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Revisa, pon en seguimiento o resuelve las solicitudes de los
                residentes.
              </p>
            </div>
            <Link
              to="/pqrs"
              className="text-xs font-bold text-indigo-600 hover:underline"
            >
              Ver todas
            </Link>
          </div>

          {cargando ? (
            <p className="text-sm text-slate-400">Cargando solicitudes...</p>
          ) : pqrsList.length === 0 ? (
            <p className="text-sm text-slate-400">
              No hay solicitudes PQRS registradas.
            </p>
          ) : (
            <div className="space-y-3">
              {pqrsList.slice(0, 4).map((p) => {
                const resuelto = String(p.estado || "")
                  .toLowerCase()
                  .includes("resuelt");
                return (
                  <div
                    key={p.id}
                    className="p-4 rounded-xl border border-slate-100 bg-slate-50/70 flex items-center justify-between gap-3"
                  >
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded text-[11px] font-bold bg-indigo-50 text-indigo-600 mb-1">
                        {p.tipo || "Solicitud"}
                      </span>
                      <p className="text-sm font-bold text-slate-800">
                        {p.asunto || p.titulo || "Sin asunto"}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {p.usuario?.nombre || p.residente || "Residente"} ·
                        Torre {p.usuario?.torre || p.torre || "-"} · Apto{" "}
                        {p.usuario?.apartamento || p.apartamento || "-"}
                      </p>
                    </div>

                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full shrink-0 ${
                        resuelto
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {p.estado || "Pendiente"}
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
