import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import visitanteService from "../../services/visitanteService.jsx";

function formatearHora(valor) {
  if (!valor) return "--:--";
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) {
    return String(valor).slice(11, 16) || String(valor);
  }
  return fecha.toLocaleTimeString("es-CO", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function VisitorList() {
  const [visitantes, setVisitantes] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargar = async () => {
      try {
        setCargando(true);
        const data = await visitanteService.obtenerVisitas();
        const lista = Array.isArray(data) ? data : [];

        const ordenados = [...lista].sort((a, b) => {
          const fa = new Date(a.fechaIngreso || a.ingreso || 0).getTime();
          const fb = new Date(b.fechaIngreso || b.ingreso || 0).getTime();
          if (fb !== fa) return fb - fa;
          return Number(b.id || 0) - Number(a.id || 0);
        });

        // Máximo 5 registros en el panel del Dashboard
        setVisitantes(ordenados.slice(0, 5));
      } catch (err) {
        console.error("Error cargando últimos ingresos:", err);
        setVisitantes([]);
      } finally {
        setCargando(false);
      }
    };

    cargar();
  }, []);

  const obtenerSubtitulo = (v) => {
    const partes = [];
    if (v.usuario?.apartamento || v.usuario?.apto) {
      partes.push(`Apto ${v.usuario.apartamento || v.usuario.apto}`);
    } else if (v.usuario?.torre) {
      partes.push(`Torre ${v.usuario.torre}`);
    }
    if (v.tipo) partes.push(v.tipo);
    return partes.join(" · ") || "Visita";
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-lg text-slate-800">Últimos Ingresos</h3>
        <Link
          to="/visitantes"
          className="text-sm font-bold text-indigo-600 hover:underline"
        >
          Ver todos
        </Link>
      </div>

      {cargando ? (
        <p className="text-sm text-slate-400 py-6 text-center">
          Cargando últimos ingresos...
        </p>
      ) : visitantes.length === 0 ? (
        <p className="text-sm text-slate-400 py-6 text-center">
          No hay ingresos registrados aún.
        </p>
      ) : (
        <div className="divide-y divide-slate-100">
          {visitantes.map((v) => {
            const enConjunto = v.estado === "En conjunto";
            const inicial = String(v.nombre || "V")
              .trim()
              .charAt(0)
              .toUpperCase();

            return (
              <div
                key={v.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 font-bold text-sm flex items-center justify-center shrink-0">
                    {inicial}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-800 truncate">
                      {v.nombre}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {obtenerSubtitulo(v)}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-xs font-semibold text-slate-500">
                    {formatearHora(v.fechaIngreso || v.ingreso)}
                  </p>
                  <span
                    className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      enConjunto
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {v.estado || "En conjunto"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
