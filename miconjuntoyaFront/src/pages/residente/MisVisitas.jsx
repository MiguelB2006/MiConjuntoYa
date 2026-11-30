import { useEffect, useState } from "react";
import { UserPlus, ShieldCheck, Clock } from "lucide-react";

const API_VISITAS = "http://localhost:8080/api/visitas";

function obtenerFechaHoraLocalISO() {
  const ahora = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${ahora.getFullYear()}-${pad(ahora.getMonth() + 1)}-${pad(
    ahora.getDate(),
  )}T${pad(ahora.getHours())}:${pad(ahora.getMinutes())}:${pad(
    ahora.getSeconds(),
  )}`;
}

export default function MisVisitas({ residente }) {
  const [visitas, setVisitas] = useState([]);
  const [nombre, setNombre] = useState("");
  const [tipo, setTipo] = useState("Familiar");
  const [fechaIngreso, setFechaIngreso] = useState("");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState(null);

  const cargarMisVisitas = async () => {
    setCargando(true);
    try {
      const res = await fetch(API_VISITAS);
      if (!res.ok) throw new Error("No se pudieron cargar las visitas");
      const data = await res.json();

      const filtradas = Array.isArray(data)
        ? data.filter((v) => {
            if (residente?.id && v.usuario?.id != null) {
              return Number(v.usuario.id) === Number(residente.id);
            }
            return false;
          })
        : [];

      filtradas.sort((a, b) => (b.id || 0) - (a.id || 0));
      setVisitas(filtradas);
    } catch (err) {
      console.error(err);
      setMensaje({
        tipo: "error",
        texto: "Error al cargar el historial de visitas.",
      });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (!residente?.id) {
      setCargando(false);
      return;
    }
    cargarMisVisitas();
  }, [residente?.id]);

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

    if (!nombre.trim()) {
      setMensaje({
        tipo: "error",
        texto: "Ingresa el nombre completo del visitante.",
      });
      return;
    }

    setGuardando(true);
    try {
      const fechaFormateada = fechaIngreso
        ? fechaIngreso.length === 16
          ? `${fechaIngreso}:00`
          : fechaIngreso
        : obtenerFechaHoraLocalISO();

      const nuevaVisita = {
        usuario: { id: residente.id },
        nombre: nombre.trim(),
        tipo,
        fechaIngreso: fechaFormateada,
        estado: "Programada",
      };

      const res = await fetch(API_VISITAS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevaVisita),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "No se pudo registrar la visita.");
      }

      setNombre("");
      setTipo("Familiar");
      setFechaIngreso("");
      setMensaje({
        tipo: "ok",
        texto: "Visita pre-autorizada y enviada a portería / administración.",
      });

      await cargarMisVisitas();
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    } finally {
      setGuardando(false);
    }
  };

  const formatearFecha = (valor) => {
    if (!valor) return "Sin fecha";
    const d = new Date(valor);
    if (Number.isNaN(d.getTime())) return valor;
    return d.toLocaleString("es-CO", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-800">Mis Visitas</h1>
        <p className="text-sm text-slate-500">
          Registra con anticipación tus visitantes para agilizar su ingreso en
          portería.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 max-w-4xl"
      >
        <div className="flex items-center gap-2 font-bold text-slate-800">
          <UserPlus size={18} className="text-indigo-600" />
          <span>Registrar Visita</span>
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
            Nombre Completo
          </label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej. Juan Pérez"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Tipo de Visita
          </label>
          <select
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="Familiar">Familiar</option>
            <option value="Visita">Visita / Amigo</option>
            <option value="Servicio">Servicio / Domicilio</option>
            <option value="Mantenimiento">Mantenimiento</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Fecha y Hora de Llegada
          </label>
          <input
            type="datetime-local"
            value={fechaIngreso}
            onChange={(e) => setFechaIngreso(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <button
          type="submit"
          disabled={guardando}
          className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <ShieldCheck size={18} />
          <span>{guardando ? "Registrando..." : "Pre-autorizar Ingreso"}</span>
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 max-w-4xl">
        <h2 className="font-bold text-slate-800">
          Historial de Autorizaciones
        </h2>

        {cargando ? (
          <p className="text-sm text-slate-400">Cargando autorizaciones...</p>
        ) : visitas.length === 0 ? (
          <p className="text-sm text-slate-400">
            Aún no has registrado visitas.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {visitas.map((visita) => {
              const enConjunto = visita.estado === "En conjunto";
              const salio = visita.estado === "Salió";

              return (
                <div
                  key={visita.id}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-800">
                        {visita.nombre}
                      </span>
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          enConjunto
                            ? "bg-emerald-50 text-emerald-700"
                            : salio
                              ? "bg-slate-100 text-slate-600"
                              : "bg-indigo-50 text-indigo-700"
                        }`}
                      >
                        {visita.estado || "Programada"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {visita.tipo}
                    </p>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <Clock size={12} />
                      <span>
                        Llegada estimada: {formatearFecha(visita.fechaIngreso)}
                      </span>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
