import { useEffect, useState } from "react";
import {
  MessageSquarePlus,
  Send,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const API_PQRS = "http://localhost:8080/api/pqrs";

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

function getEstadoBadge(estado) {
  const limpio = String(estado || "Pendiente").toLowerCase();
  if (limpio.includes("resuelt")) {
    return "bg-emerald-100 text-emerald-700 border-emerald-200";
  }
  if (limpio.includes("revision") || limpio.includes("revisión")) {
    return "bg-indigo-100 text-indigo-700 border-indigo-200";
  }
  return "bg-amber-100 text-amber-700 border-amber-200";
}

function getEstadoIcon(estado) {
  const limpio = String(estado || "Pendiente").toLowerCase();
  if (limpio.includes("resuelt")) {
    return <CheckCircle2 size={14} />;
  }
  if (limpio.includes("revision") || limpio.includes("revisión")) {
    return <AlertCircle size={14} />;
  }
  return <Clock size={14} />;
}

export default function MisPQRS({ residente }) {
  const [pqrsList, setPqrsList] = useState([]);
  const [tipo, setTipo] = useState("Peticion");
  const [asunto, setAsunto] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState(null);

  const cargarMisPQRS = async () => {
    setCargando(true);
    try {
      const res = await fetch(API_PQRS);
      if (!res.ok) throw new Error("No se pudieron cargar las PQRS.");
      const data = await res.json();

      const filtradas = Array.isArray(data)
        ? data.filter((item) => {
            if (residente?.id && item.usuario?.id != null) {
              return Number(item.usuario.id) === Number(residente.id);
            }
            const mismaTorre =
              !residente?.torre ||
              String(item.usuario?.torre || "").toLowerCase() ===
                String(residente.torre).toLowerCase();
            const mismoApto =
              !residente?.apartamento ||
              String(item.usuario?.apartamento || "").toLowerCase() ===
                String(residente.apartamento).toLowerCase();
            return mismaTorre && mismoApto;
          })
        : [];

      filtradas.sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
      setPqrsList(filtradas);
    } catch (err) {
      console.error("Error cargando PQRS:", err);
      setMensaje({
        tipo: "error",
        texto: "No se pudo cargar tu historial de PQRS.",
      });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarMisPQRS();
  }, [residente?.id, residente?.torre, residente?.apartamento]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje(null);

    if (!residente?.id) {
      setMensaje({
        tipo: "error",
        texto: "No se encontró la sesión del residente.",
      });
      return;
    }

    if (!asunto.trim() || !descripcion.trim()) {
      setMensaje({
        tipo: "error",
        texto: "Completa el asunto y la descripción de tu solicitud.",
      });
      return;
    }

    setEnviando(true);
    try {
      const payload = {
        usuario: { id: residente.id },
        tipo,
        asunto: asunto.trim(),
        descripcion: descripcion.trim(),
        estado: "Pendiente",
      };

      const res = await fetch(API_PQRS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "No se pudo enviar la PQR.");
      }

      setTipo("Peticion");
      setAsunto("");
      setDescripcion("");
      setMensaje({
        tipo: "ok",
        texto: "Tu PQR fue registrada y enviada a administración.",
      });

      await cargarMisPQRS();
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 bg-slate-50 h-full space-y-6">
      <div>
        <h2 className="text-2xl lg:text-3xl font-bold text-slate-800">
          Mis PQRS
        </h2>
        <p className="text-slate-500 mt-1">
          Envía peticiones, quejas, reclamos o sugerencias a la administración y
          consulta su seguimiento.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-1 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 h-fit"
        >
          <div className="flex items-center gap-2 font-bold text-slate-800">
            <MessageSquarePlus size={18} className="text-indigo-600" />
            <span>Radicar Nueva PQR</span>
          </div>

          {mensaje && (
            <div
              className={`px-4 py-2.5 rounded-xl text-sm font-medium ${
                mensaje.tipo === "ok"
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-rose-50 text-rose-700 border border-rose-200"
              }`}
            >
              {mensaje.texto}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Tipo de Solicitud
            </label>
            <select
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="Peticion">Peticion</option>
              <option value="Queja">Queja</option>
              <option value="Reclamo">Reclamo</option>
              <option value="Sugerencia">Sugerencia</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Asunto
            </label>
            <input
              type="text"
              value={asunto}
              onChange={(e) => setAsunto(e.target.value)}
              placeholder="Ej. Iluminación en pasillo o ruido"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Descripción
            </label>
            <textarea
              rows={4}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Describe los detalles de tu solicitud..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Send size={16} />
            <span>{enviando ? "Enviando..." : "Enviar PQR"}</span>
          </button>
        </form>

        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-slate-800">
              Mis Solicitudes Registradas
            </h3>
            <span className="text-xs font-semibold text-slate-500">
              {pqrsList.length}{" "}
              {pqrsList.length === 1 ? "registro" : "registros"}
            </span>
          </div>

          {cargando ? (
            <p className="text-sm text-slate-400 py-6">Cargando tus PQRS...</p>
          ) : pqrsList.length === 0 ? (
            <p className="text-sm text-slate-400 py-6">
              Aún no has radicado ninguna PQR.
            </p>
          ) : (
            <div className="space-y-3">
              {pqrsList.map((item) => {
                const fechaTexto = formatearFecha(item.fechaCreacion);
                const estadoActual = item.estado || "Pendiente";

                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl border border-slate-200 bg-white space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                          {item.tipo || "Peticion"}
                        </span>
                        <h4 className="font-bold text-sm text-slate-800">
                          {item.asunto || "Sin asunto"}
                        </h4>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${getEstadoBadge(estadoActual)}`}
                      >
                        {getEstadoIcon(estadoActual)}
                        {estadoActual}
                      </span>
                    </div>

                    {item.descripcion && (
                      <p className="text-sm text-slate-600">
                        {item.descripcion}
                      </p>
                    )}

                    <p className="text-xs text-slate-400 flex items-center gap-1">
                      <Clock size={12} />
                      <span>{fechaTexto}</span>
                    </p>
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
