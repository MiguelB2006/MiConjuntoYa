import { useEffect, useState } from "react";
import ModalAtenderPQRS from "../../components/admin/pqrs/ModalAtenderPQRS";

const API_PQRS = "http://localhost:8080/api/pqrs";

function getEstadoBadge(estado) {
  switch (estado) {
    case "Pendiente":
      return "bg-amber-100 text-amber-700 border-amber-200";
    case "En revision":
    case "En revisión":
      return "bg-indigo-100 text-indigo-700 border-indigo-200";
    case "Resuelto":
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    default:
      return "bg-slate-100 text-slate-600 border-slate-200";
  }
}

export default function PQRS() {
  const [pqrsList, setPqrsList] = useState([]);
  const [pqrsSeleccionada, setPqrsSeleccionada] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const cargarPqrs = async () => {
    try {
      setCargando(true);
      setError(null);
      const res = await fetch(API_PQRS);
      if (!res.ok) {
        throw new Error("No se pudieron cargar las PQRS.");
      }
      const data = await res.json();
      const lista = Array.isArray(data) ? data : [];
      lista.sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
      setPqrsList(lista);
    } catch (err) {
      console.error("Error cargando PQRS:", err);
      setError(err.message || "Error al cargar las PQRS.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarPqrs();
  }, []);

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 bg-slate-50 h-full">
      <div className="mb-6">
        <h2 className="text-2xl lg:text-3xl font-bold text-slate-800">
          PQRS / Quejas
        </h2>
        <p className="text-slate-500 mt-1">
          Revisa, pon en seguimiento o resuelve las solicitudes de los
          residentes.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {cargando ? (
        <p className="text-sm text-slate-400">Cargando PQRS...</p>
      ) : pqrsList.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-6 text-sm text-slate-400">
          No hay PQRS registradas.
        </div>
      ) : (
        <div className="space-y-3">
          {pqrsList.map((item) => {
            const estadoActual = item.estado || "Pendiente";
            const ubicacion = [
              item.usuario?.torre ? `Torre ${item.usuario.torre}` : null,
              item.usuario?.apartamento
                ? `Apto ${item.usuario.apartamento}`
                : null,
            ]
              .filter(Boolean)
              .join(" · ");

            return (
              <div
                key={item.id}
                onClick={() => setPqrsSeleccionada(item)}
                className="cursor-pointer rounded-2xl bg-white border border-slate-200 p-4 hover:border-indigo-300 transition-colors flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                      {item.tipo || "Peticion"}
                    </span>
                    <p className="font-bold text-slate-800 truncate">
                      {item.asunto}
                    </p>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 truncate">
                    {item.usuario?.nombre || "Residente"}
                    {ubicacion ? ` · ${ubicacion}` : ""}
                  </p>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border shrink-0 ${getEstadoBadge(estadoActual)}`}
                >
                  {estadoActual}
                </span>
              </div>
            );
          })}
        </div>
      )}

      <ModalAtenderPQRS
        pqrs={pqrsSeleccionada}
        onClose={() => setPqrsSeleccionada(null)}
        onActualizado={cargarPqrs}
      />
    </div>
  );
}
