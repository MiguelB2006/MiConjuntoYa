import { useEffect, useState } from "react";
import { Megaphone, AlertCircle, Clock } from "lucide-react";

const API_COMUNICADOS = "http://localhost:8080/api/comunicados";

function esUrgente(item) {
  if (typeof item?.urgente === "boolean") return item.urgente;
  const valor = String(
    item?.importancia || item?.prioridad || item?.nivel || "",
  ).toLowerCase();
  return valor.includes("urgent") || valor.includes("alta");
}

function formatearFecha(valor) {
  if (!valor) return "Reciente";
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return String(valor);
  return d.toLocaleString("es-CO", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ComunicadosResidente() {
  const [comunicados, setComunicados] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargarComunicados = async () => {
      try {
        setCargando(true);
        setError(null);
        const res = await fetch(API_COMUNICADOS);
        if (!res.ok) {
          throw new Error("No se pudieron cargar los comunicados.");
        }
        const data = await res.json();
        const lista = Array.isArray(data) ? data : [];
        lista.sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
        setComunicados(lista);
      } catch (err) {
        console.error("Error cargando comunicados:", err);
        setError("No se pudieron cargar los comunicados del conjunto.");
      } finally {
        setCargando(false);
      }
    };

    cargarComunicados();
  }, []);

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 bg-slate-50 h-full">
      <div className="mb-8">
        <h2 className="text-2xl lg:text-3xl font-bold text-slate-800">
          Muro de Comunicados
        </h2>
        <p className="text-slate-500 mt-1">
          Mantente informado con las últimas noticias de la administración.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {cargando ? (
        <p className="text-sm text-slate-400">Cargando comunicados...</p>
      ) : comunicados.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400 text-sm">
          No hay comunicados publicados por el momento.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {comunicados.map((item) => {
            const urgente = esUrgente(item);
            const cuerpo =
              item.mensaje || item.contenido || item.descripcion || "";
            const fechaTexto = formatearFecha(
              item.fechaCreacion ||
                item.fechaPublicacion ||
                item.fecha_creacion ||
                item.fecha,
            );

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between gap-5"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      urgente
                        ? "bg-rose-50 text-rose-600 border border-rose-200"
                        : "bg-indigo-50 text-indigo-600 border border-indigo-200"
                    }`}
                  >
                    {urgente ? (
                      <AlertCircle size={20} />
                    ) : (
                      <Megaphone size={20} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-base text-slate-800">
                        {item.titulo || "Comunicado"}
                      </h3>
                      {urgente && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wide bg-rose-100 text-rose-700">
                          URGENTE
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-600 mt-3 leading-relaxed whitespace-pre-line">
                      {cuerpo}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium pt-2">
                  <Clock size={14} />
                  <span>{fechaTexto}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
