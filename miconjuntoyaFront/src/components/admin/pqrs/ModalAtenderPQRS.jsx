import { useEffect, useState } from "react";
import { X, Clock, CheckCircle2 } from "lucide-react";

const API_PQRS = "http://localhost:8080/api/pqrs";

export default function ModalAtenderPQRS({
  pqrs,
  onClose,
  onActualizarEstado,
  onActualizado,
}) {
  const [respuestaAdmin, setRespuestaAdmin] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setError(null);
    setGuardando(false);
    setRespuestaAdmin(pqrs?.respuesta || "");
  }, [pqrs]);

  if (!pqrs) return null;

  const cambiarEstado = async (nuevoEstado) => {
    if (!pqrs.id || guardando) return;
    setGuardando(true);
    setError(null);

    try {
      const payload = {
        estado: nuevoEstado,
        ...(respuestaAdmin.trim() ? { respuesta: respuestaAdmin.trim() } : {}),
      };

      const res = await fetch(`${API_PQRS}/${pqrs.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(
          errData.message || `No se pudo actualizar la PQR (${res.status}).`,
        );
      }

      if (typeof onActualizarEstado === "function") {
        await onActualizarEstado(pqrs.id, nuevoEstado, respuestaAdmin.trim());
      } else if (typeof onActualizado === "function") {
        await onActualizado();
      }

      if (typeof onClose === "function") {
        onClose();
      }
    } catch (err) {
      console.error("Error actualizando PQR:", err);
      setError(err.message || "Error al actualizar la PQR.");
    } finally {
      setGuardando(false);
    }
  };

  const handleCerrar = () => {
    setGuardando(false);
    setError(null);
    if (typeof onClose === "function") {
      onClose();
    }
  };

  const getEstadoBadge = (estado) => {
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
  };

  const nombreResidente = pqrs.residente || pqrs.usuario?.nombre || "Residente";

  const torreTexto = pqrs.torre ?? pqrs.usuario?.torre;
  const aptoTexto = pqrs.apto ?? pqrs.usuario?.apartamento;

  const ubicacionResidente = [
    torreTexto ? `Torre ${torreTexto}` : null,
    aptoTexto ? `Apto ${aptoTexto}` : null,
  ]
    .filter(Boolean)
    .join(" - ");

  const fechaRadicacion = pqrs.fecha || pqrs.fechaCreacion || "Sin fecha";
  const estadoActual = pqrs.estado || "Pendiente";

  return (
    <div
      className="fixed inset-0 z-999 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
      onClick={handleCerrar}
    >
      <div
        className="relative z-10 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl border border-slate-100 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold text-slate-800">
              Detalle de Queja
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Radicado: {pqrs.id}</p>
          </div>
          <button
            type="button"
            onClick={handleCerrar}
            aria-label="Cerrar modal"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-slate-50 border border-slate-200/70 p-4">
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-400">
              Residente
            </p>
            <p className="text-sm font-semibold text-slate-800 mt-0.5">
              {nombreResidente}
            </p>
            <p className="text-xs text-slate-500">
              {ubicacionResidente || "Torre - Apto"}
            </p>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase text-slate-400">
              Fecha de Radicación
            </p>
            <p className="text-xs text-slate-600 mt-0.5">{fechaRadicacion}</p>
            <span
              className={`inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${getEstadoBadge(estadoActual)}`}
            >
              {estadoActual}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-bold text-slate-800">
            Asunto: {pqrs.asunto}
          </p>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-sm text-slate-700">
            {pqrs.descripcion}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Gestión y Respuesta (Opcional)
          </label>
          <textarea
            rows={3}
            value={respuestaAdmin}
            onChange={(e) => setRespuestaAdmin(e.target.value)}
            placeholder="Escribe aquí las acciones tomadas o la respuesta al residente..."
            className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={handleCerrar}
            className="px-4 py-2.5 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Cerrar
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={guardando}
              onClick={() => cambiarEstado("En revision")}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Clock size={16} />
              <span>Marcar en Revisión</span>
            </button>

            <button
              type="button"
              disabled={guardando}
              onClick={() => cambiarEstado("Resuelto")}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-emerald-500 hover:bg-emerald-600 text-white disabled:opacity-50 transition-colors cursor-pointer"
            >
              <CheckCircle2 size={16} />
              <span>Resolver Caso</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
