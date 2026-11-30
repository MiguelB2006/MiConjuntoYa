import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Clock, ArrowRight, Search } from "lucide-react";
import { zonaComunService } from "../../services/zonaComunService.jsx";

function formatearHoraCorta(hora) {
  if (!hora) return "--:--";
  const texto = String(hora);
  if (texto.includes("T")) return texto.split("T")[1].slice(0, 5);
  return texto.slice(0, 5);
}

function yaCumplioSalida(fechaStr, horaFinStr, ahoraMs) {
  if (!fechaStr || !horaFinStr) return false;

  const fechaLimpia = String(fechaStr).trim().slice(0, 10);
  const horaLimpia = String(horaFinStr).trim();
  const hhmm = horaLimpia.includes("T")
    ? horaLimpia.split("T")[1].slice(0, 5)
    : horaLimpia.slice(0, 5);

  const partesFecha = fechaLimpia.split("-").map(Number);
  const partesHora = hhmm.split(":").map(Number);

  if (
    partesFecha.length !== 3 ||
    partesHora.length < 2 ||
    partesFecha.some(Number.isNaN) ||
    partesHora.some(Number.isNaN)
  ) {
    return false;
  }

  const [yyyy, mm, dd] = partesFecha;
  const [hh, min] = partesHora;
  const finMs = new Date(yyyy, mm - 1, dd, hh, min, 0, 0).getTime();

  return ahoraMs >= finMs;
}

function getEstadoBadge(estado) {
  switch (estado) {
    case "Aprobada":
      return "bg-emerald-100 text-emerald-700";
    case "Rechazada":
    case "Cancelada":
      return "bg-rose-100 text-rose-700";
    default:
      return "bg-amber-100 text-amber-700";
  }
}

export default function ReservasActivasList({ onCountChange }) {
  const [reservas, setReservas] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargar = async () => {
      try {
        setCargando(true);
        const [reservasResp, zonasResp, usuariosResp] = await Promise.all([
          zonaComunService.obtenerReservas().catch(() => []),
          zonaComunService.obtenerZonas().catch(() => []),
          zonaComunService.obtenerUsuarios().catch(() => []),
        ]);

        const listaReservas = Array.isArray(reservasResp) ? reservasResp : [];
        const listaZonas = Array.isArray(zonasResp) ? zonasResp : [];
        const listaUsuarios = Array.isArray(usuariosResp) ? usuariosResp : [];
        const ahoraMs = Date.now();

        const activas = listaReservas
          .filter((r) => {
            const fechaRaw = r.fecha || r.fechaReserva || r.fecha_reserva || "";
            const finRaw = r.horaFin || r.hora_fin || "";
            return !yaCumplioSalida(fechaRaw, finRaw, ahoraMs);
          })
          .map((r) => {
            const idZona = Number(r.zonaId ?? r.zona_id ?? r.zona?.id ?? 0);
            const zonaNombreObj =
              typeof r.zona === "object" ? r.zona?.nombre : r.zona;
            const zonaMatch = listaZonas.find(
              (z) => Number(z.id) === idZona || z.nombre === zonaNombreObj,
            );

            const idUsuario = Number(
              r.usuarioId ?? r.usuario_id ?? r.usuario?.id ?? 0,
            );
            const usuarioMatch =
              r.usuario ||
              listaUsuarios.find((u) => Number(u.id) === idUsuario);

            const nombreResidente =
              usuarioMatch?.nombre ||
              r.residente ||
              (idUsuario ? `Residente #${idUsuario}` : "Residente");

            const ubicacion = [
              usuarioMatch?.torre ? `Torre ${usuarioMatch.torre}` : null,
              usuarioMatch?.apartamento
                ? `Apto ${usuarioMatch.apartamento}`
                : null,
            ]
              .filter(Boolean)
              .join(" · ");

            const inicio = r.horaInicio ?? r.hora_inicio;
            const fin = r.horaFin ?? r.hora_fin;

            return {
              id: r.id,
              zonaNombre: zonaMatch?.nombre || zonaNombreObj || "Zona Común",
              residente: nombreResidente,
              ubicacion,
              fecha: r.fecha || r.fechaReserva || r.fecha_reserva || "",
              horario:
                r.horario ||
                `${formatearHoraCorta(inicio)} - ${formatearHoraCorta(fin)}`,
              estado: r.estado || "Pendiente",
            };
          });

        setReservas(activas);
        if (typeof onCountChange === "function") {
          onCountChange(activas.length);
        }
      } catch (err) {
        console.error("Error cargando reservas activas:", err);
        setReservas([]);
        if (typeof onCountChange === "function") {
          onCountChange(0);
        }
      } finally {
        setCargando(false);
      }
    };

    cargar();
  }, [onCountChange]);

  const reservasFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return reservas;
    return reservas.filter((r) =>
      `${r.zonaNombre} ${r.residente} ${r.ubicacion} ${r.fecha}`
        .toLowerCase()
        .includes(q),
    );
  }, [reservas, busqueda]);

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <h3 className="font-bold text-lg text-slate-800">Reservas Activas</h3>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar residente, apto o zona..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>
          <Link
            to="/zonas"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-xl text-xs font-bold transition-colors shrink-0"
          >
            Ir a Reservas <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {cargando ? (
        <p className="text-sm text-slate-400 py-6 text-center">
          Cargando reservas activas...
        </p>
      ) : reservasFiltradas.length === 0 ? (
        <p className="text-sm text-slate-400 py-6 text-center">
          No hay reservas activas que coincidan.
        </p>
      ) : (
        <div className="divide-y divide-slate-100">
          {reservasFiltradas.slice(0, 6).map((r) => (
            <div
              key={r.id}
              className="py-3 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="font-bold text-sm text-slate-800 truncate">
                  {r.zonaNombre}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {r.residente}
                  {r.ubicacion ? ` · ${r.ubicacion}` : ""}
                </p>
                <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-400 font-medium">
                  {r.fecha && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={12} /> {r.fecha}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-slate-600 font-semibold">
                    <Clock size={12} /> {r.horario}
                  </span>
                </div>
              </div>

              <span
                className={`px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${getEstadoBadge(r.estado)}`}
              >
                {r.estado}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
