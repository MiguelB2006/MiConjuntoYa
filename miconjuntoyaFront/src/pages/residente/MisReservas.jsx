import { useEffect, useState } from "react";
import { Calendar, Clock, CheckCircle, XCircle, Info } from "lucide-react";

const API_RESERVAS = "http://localhost:8080/api/reservas";

function formatearHora(hora) {
  if (!hora) return "--:--";
  const texto = String(hora).trim();
  if (texto.includes("T")) return texto.split("T")[1].slice(0, 5);
  return texto.slice(0, 5);
}

export default function MisReservas({ residente }) {
  const [reservas, setReservas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargarMisReservas = async () => {
      setCargando(true);
      setError(null);
      try {
        const res = await fetch(API_RESERVAS);
        if (!res.ok) throw new Error("No se pudieron cargar las reservas.");
        const data = await res.json();

        const filtradas = Array.isArray(data)
          ? data.filter((r) => {
              if (residente?.id && r.usuario?.id != null) {
                return Number(r.usuario.id) === Number(residente.id);
              }
              const mismaTorre =
                !residente?.torre ||
                String(r.usuario?.torre || "").toLowerCase() ===
                  String(residente.torre).toLowerCase();
              const mismoApto =
                !residente?.apartamento ||
                String(r.usuario?.apartamento || "").toLowerCase() ===
                  String(residente.apartamento).toLowerCase();
              return mismaTorre && mismoApto;
            })
          : [];

        filtradas.sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
        setReservas(filtradas);
      } catch (err) {
        console.error("Error cargando reservas del residente:", err);
        setError("No se pudo cargar tu historial de reservas.");
      } finally {
        setCargando(false);
      }
    };

    cargarMisReservas();
  }, [residente?.id, residente?.torre, residente?.apartamento]);

  const getEstadoBadge = (estado) => {
    switch (estado) {
      case "Pendiente":
        return "bg-amber-100 text-amber-700 border-amber-200";
      case "Aprobada":
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "Rechazada":
      case "Cancelada":
        return "bg-rose-100 text-rose-700 border-rose-200";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const getEstadoIcon = (estado) => {
    switch (estado) {
      case "Pendiente":
        return <Clock size={14} />;
      case "Aprobada":
        return <CheckCircle size={14} />;
      case "Rechazada":
      case "Cancelada":
        return <XCircle size={14} />;
      default:
        return <Clock size={14} />;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 bg-slate-50 h-full">
      <div className="mb-8">
        <h2 className="text-2xl lg:text-3xl font-bold text-slate-800">
          Mis Reservas
        </h2>
        <p className="text-slate-500 mt-1">
          Consulta el estado y el historial de tus reservas de zonas comunes.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-1">
          <div className="bg-linear-to-br from-indigo-600 to-indigo-800 p-6 rounded-2xl shadow-md text-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <Info size={24} className="text-white" />
              </div>
              <h3 className="font-bold text-lg">Información Importante</h3>
            </div>
            <p className="text-indigo-100 leading-relaxed text-sm">
              Para solicitar una nueva reserva de espacios comunes (Salón
              Social, Zona BBQ, Cancha Sintética, etc.), por favor{" "}
              <strong>acércate directamente al puesto de administración</strong>
              .
            </p>
            <div className="mt-5 p-3 bg-white/10 rounded-xl text-sm border border-white/20">
              Actualmente las reservas solo pueden ser generadas y gestionadas
              en el sistema por la administración del conjunto.
            </div>
          </div>
        </div>

        <div className="xl:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-bold text-lg text-slate-800">
              Historial de Reservas
            </h3>
          </div>

          <div className="p-5 space-y-4">
            {cargando ? (
              <p className="text-sm text-slate-400">Cargando reservas...</p>
            ) : error ? (
              <p className="text-sm text-rose-600">{error}</p>
            ) : reservas.length === 0 ? (
              <p className="text-sm text-slate-400">
                Aún no tienes reservas registradas.
              </p>
            ) : (
              reservas.map((reserva) => {
                const nombreZona =
                  reserva.zona?.nombre || reserva.zonaNombre || "Zona Común";
                const estadoActual = reserva.estado || "Pendiente";
                const horarioTexto = `${formatearHora(reserva.horaInicio)} - ${formatearHora(reserva.horaFin)}`;

                return (
                  <div
                    key={reserva.id}
                    className="p-4 border border-slate-100 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white hover:border-slate-300 hover:shadow-sm transition-all"
                  >
                    <div className="flex items-start sm:items-center gap-4">
                      <div className="hidden sm:flex w-12 h-12 rounded-full bg-slate-50 border border-slate-100 items-center justify-center text-slate-400">
                        <Calendar size={20} />
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <h4 className="font-bold text-slate-800">
                            {nombreZona}
                          </h4>
                          <span
                            className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${getEstadoBadge(estadoActual)}`}
                          >
                            {getEstadoIcon(estadoActual)} {estadoActual}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-slate-500 font-medium">
                          <span className="flex items-center gap-1.5">
                            <Calendar size={14} />{" "}
                            {reserva.fechaReserva || "Sin fecha"}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Clock size={14} /> {horarioTexto}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
