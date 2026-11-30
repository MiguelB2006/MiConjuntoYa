import React, { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Users,
  Clock,
  Calendar as CalendarIcon,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Tent,
  Flame,
  Waves,
  Dumbbell,
  UserCheck,
} from "lucide-react";
import ModalNuevaReserva from "../../components/admin/zonas/ModalNuevaReserva.jsx";
import ModalGestionZona from "../../components/admin/zonas/ModalGestionZona.jsx";
import { zonaComunService } from "../../services/zonaComunService.jsx";

const STORAGE_ESTADOS_KEY = "miconjuntoya_estados_zonas";

function leerEstadosGuardados() {
  try {
    const raw = localStorage.getItem(STORAGE_ESTADOS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function guardarEstadoLocal(idZona, estado) {
  try {
    const actual = leerEstadosGuardados();
    actual[String(idZona)] = estado;
    localStorage.setItem(STORAGE_ESTADOS_KEY, JSON.stringify(actual));
  } catch {
    // Ignorar errores de almacenamiento local
  }
}

function obtenerEstiloZona(nombre = "") {
  const n = nombre.toLowerCase();
  if (n.includes("bbq") || n.includes("asador")) {
    return {
      icono: <Flame size={32} className="text-orange-500" />,
      colorFondo: "bg-orange-50",
    };
  }
  if (n.includes("piscina")) {
    return {
      icono: <Waves size={32} className="text-cyan-500" />,
      colorFondo: "bg-cyan-50",
    };
  }
  if (n.includes("gimnasio") || n.includes("gym")) {
    return {
      icono: <Dumbbell size={32} className="text-slate-500" />,
      colorFondo: "bg-slate-100",
    };
  }
  return {
    icono: <Tent size={32} className="text-indigo-500" />,
    colorFondo: "bg-indigo-50",
  };
}

function formatearHoraCorta(hora) {
  if (!hora) return "--:--";
  const texto = String(hora);
  if (texto.includes("T")) return texto.split("T")[1].slice(0, 5);
  return texto.slice(0, 5);
}

// Devuelve true si ya se cumplió la fecha y hora de salida (horaFin)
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

export default function ZonasComunes() {
  const [zonasRaw, setZonasRaw] = useState([]);
  const [listaReservas, setListaReservas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [estadosLocales, setEstadosLocales] = useState(() =>
    leerEstadosGuardados(),
  );
  const [cargando, setCargando] = useState(true);
  const [errorBackend, setErrorBackend] = useState("");
  const [ahoraMs, setAhoraMs] = useState(() => Date.now());

  const [showModalNueva, setShowModalNueva] = useState(false);
  const [zonaSeleccionadaId, setZonaSeleccionadaId] = useState(null);

  useEffect(() => {
    const intervalo = setInterval(() => {
      setAhoraMs(Date.now());
    }, 30000);
    return () => clearInterval(intervalo);
  }, []);

  const cargarDatos = async () => {
    try {
      setErrorBackend("");
      setCargando(true);
      const [zonasResp, reservasResp, usuariosResp] = await Promise.all([
        zonaComunService.obtenerZonas(),
        zonaComunService.obtenerReservas().catch(() => []),
        zonaComunService.obtenerUsuarios().catch(() => []),
      ]);
      setZonasRaw(Array.isArray(zonasResp) ? zonasResp : []);
      setListaReservas(Array.isArray(reservasResp) ? reservasResp : []);
      setUsuarios(Array.isArray(usuariosResp) ? usuariosResp : []);
      setAhoraMs(Date.now());
    } catch (err) {
      setErrorBackend(
        err.message ||
          "No se pudieron cargar las zonas desde la base de datos.",
      );
      setZonasRaw([]);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const zonasData = useMemo(() => {
    return zonasRaw.map((z) => {
      const estilo = obtenerEstiloZona(z.nombre);
      const estadoGuardado = estadosLocales[String(z.id)];
      return {
        ...z,
        aforo: `${z.capacidad ?? 0} personas`,
        horario: `${formatearHoraCorta(z.horarioApertura ?? z.horario_apertura)} - ${formatearHoraCorta(z.horarioCierre ?? z.horario_cierre)}`,
        estado: estadoGuardado || z.estado || "Disponible",
        ...estilo,
      };
    });
  }, [zonasRaw, estadosLocales]);

  const reservasActivas = useMemo(() => {
    return listaReservas
      .filter((r) => {
        const fechaRaw = r.fecha || r.fechaReserva || r.fecha_reserva || "";
        const finRaw = r.horaFin || r.hora_fin || "";
        return !yaCumplioSalida(fechaRaw, finRaw, ahoraMs);
      })
      .map((r) => {
        const idZona = Number(r.zonaId ?? r.zona_id ?? r.zona?.id ?? 0);
        const zonaMatch = zonasData.find(
          (z) => Number(z.id) === idZona || z.nombre === r.zona,
        );

        const idUsuario = Number(
          r.usuarioId ?? r.usuario_id ?? r.usuario?.id ?? 0,
        );
        const usuarioMatch =
          r.usuario || usuarios.find((u) => Number(u.id) === idUsuario);

        const nombreResidente =
          usuarioMatch?.nombre ||
          r.residente ||
          (idUsuario ? `Residente #${idUsuario}` : "Residente");

        const torreVal = usuarioMatch?.torre ?? r.torre;
        const aptoVal =
          usuarioMatch?.apartamento ??
          usuarioMatch?.apto ??
          r.apartamento ??
          r.apto;

        const detalleUnidad =
          torreVal || aptoVal
            ? ` (Torre ${torreVal || "-"} - Apto ${aptoVal || "-"})`
            : "";

        const inicio = r.horaInicio ?? r.hora_inicio;
        const fin = r.horaFin ?? r.hora_fin;
        const horarioTexto =
          r.horario ||
          `${formatearHoraCorta(inicio)} - ${formatearHoraCorta(fin)}`;

        return {
          id: r.id,
          zonaId: idZona,
          zona: zonaMatch?.nombre || r.zona || "",
          residente: `${nombreResidente}${detalleUnidad}`,
          fecha: r.fecha || r.fechaReserva || r.fecha_reserva || "",
          horario: horarioTexto,
          estado: r.estado || "Programada",
        };
      });
  }, [listaReservas, zonasData, usuarios, ahoraMs]);

  const zonaSeleccionada = useMemo(
    () =>
      zonasData.find((z) => Number(z.id) === Number(zonaSeleccionadaId)) ||
      null,
    [zonasData, zonaSeleccionadaId],
  );

  const reservasDeLaZona = zonaSeleccionada
    ? reservasActivas.filter(
        (r) =>
          Number(r.zonaId) === Number(zonaSeleccionada.id) ||
          r.zona === zonaSeleccionada.nombre,
      )
    : [];

  const handleGuardarReserva = async (payloadBackend) => {
    setErrorBackend("");
    await zonaComunService.crearReserva(payloadBackend);
    await cargarDatos();
  };

  const handleCambiarEstadoZona = async (idZona, nuevoEstado) => {
    setErrorBackend("");
    guardarEstadoLocal(idZona, nuevoEstado);
    setEstadosLocales((prev) => ({ ...prev, [String(idZona)]: nuevoEstado }));

    const zonaOriginal = zonasRaw.find((z) => Number(z.id) === Number(idZona));
    try {
      await zonaComunService.actualizarEstadoZona(
        idZona,
        nuevoEstado,
        zonaOriginal,
      );
    } catch {
      // Si el backend no expone el endpoint o bloquea la petición, ya quedó persistido localmente
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 scroll-smooth bg-slate-100 h-full relative">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
        <div>
          <h2 className="text-2xl lg:text-3xl font-bold text-slate-800">
            Zonas Comunes
          </h2>
          <p className="text-slate-500 mt-1">
            Gestión de espacios, aforos y calendario de reservas.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setShowModalNueva(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-linear-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-white rounded-xl font-semibold shadow-lg transition-all"
          >
            <Plus size={18} /> Nueva Reserva
          </button>
        </div>
      </div>

      {errorBackend && (
        <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm font-medium">
          {errorBackend}
        </div>
      )}

      {cargando ? (
        <div className="bg-white rounded-2xl p-8 text-center text-slate-500 border border-slate-200">
          Cargando zonas comunes...
        </div>
      ) : zonasData.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center text-slate-500 border border-slate-200">
          No hay zonas comunes registradas en la base de datos.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {zonasData.map((zona) => {
            const reservasZona = reservasActivas.filter(
              (r) =>
                Number(r.zonaId) === Number(zona.id) || r.zona === zona.nombre,
            );
            const reservaActiva = reservasZona[0];

            return (
              <div
                key={zona.id}
                className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-all flex flex-col"
              >
                <div className="p-6 border-b border-slate-100 flex gap-4 items-start justify-between">
                  <div className="flex gap-4 items-start min-w-0">
                    <div
                      className={`p-4 rounded-2xl shrink-0 ${zona.colorFondo}`}
                    >
                      {zona.icono}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-lg text-slate-800 leading-tight">
                        {zona.nombre}
                      </h3>
                      <div className="mt-2 inline-flex">
                        <span
                          className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md font-bold ${
                            zona.estado === "Disponible"
                              ? "bg-emerald-100 text-emerald-700"
                              : zona.estado === "Mantenimiento"
                                ? "bg-rose-100 text-rose-700"
                                : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {zona.estado === "Disponible" ? (
                            <CheckCircle2 size={14} />
                          ) : zona.estado === "Mantenimiento" ? (
                            <XCircle size={14} />
                          ) : (
                            <CalendarIcon size={14} />
                          )}
                          {zona.estado}
                        </span>
                      </div>
                    </div>
                  </div>

                  <select
                    aria-label={`Estado de ${zona.nombre}`}
                    value={zona.estado}
                    onChange={(e) =>
                      handleCambiarEstadoZona(zona.id, e.target.value)
                    }
                    className="text-xs font-bold rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 shrink-0"
                  >
                    <option value="Disponible">Disponible</option>
                    <option value="Mantenimiento">Mantenimiento</option>
                    <option value="Cerrado">Cerrado</option>
                  </select>
                </div>

                <div className="p-6 bg-slate-50/50 space-y-4 flex-1">
                  <div className="flex items-center gap-3 text-slate-600">
                    <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center border border-slate-200 text-slate-400">
                      <Users size={16} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        Aforo Máximo
                      </p>
                      <p className="font-semibold text-sm">{zona.aforo}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-slate-600">
                    <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center border border-slate-200 text-slate-400">
                      <Clock size={16} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        Horario Permitido
                      </p>
                      <p className="font-semibold text-sm">{zona.horario}</p>
                    </div>
                  </div>

                  {reservaActiva ? (
                    <div className="rounded-xl bg-amber-50 border border-amber-200/80 p-3 text-xs text-amber-900">
                      <p className="font-bold flex items-center gap-1.5">
                        <UserCheck
                          size={14}
                          className="text-amber-700 shrink-0"
                        />
                        <span className="truncate">
                          Tomada por {reservaActiva.residente}
                        </span>
                      </p>
                      <p className="mt-1 text-amber-800 font-medium">
                        Hora: {reservaActiva.horario}
                        {reservaActiva.fecha ? ` · ${reservaActiva.fecha}` : ""}
                        {reservasZona.length > 1
                          ? ` (+${reservasZona.length - 1} más)`
                          : ""}
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-slate-100/80 px-3 py-2 text-xs text-slate-500">
                      Sin reservas asignadas por ahora.
                    </div>
                  )}
                </div>

                <div className="p-4 bg-white border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setZonaSeleccionadaId(zona.id)}
                    className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors text-sm flex justify-center items-center gap-2"
                  >
                    <CalendarIcon size={16} /> Ver Calendario / Gestión
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-8 bg-blue-50 border border-blue-100 p-5 rounded-2xl flex items-start gap-4 text-blue-800">
        <AlertCircle className="shrink-0 mt-0.5" />
        <div>
          <h4 className="font-bold">Información de Reservas</h4>
          <p className="text-sm mt-1 opacity-90">
            Las reservas del salón comunal y la zona BBQ deben realizarse con al
            menos 48 horas de anticipación. El uso de la piscina no requiere
            reserva, pero está sujeto al aforo máximo.
          </p>
        </div>
      </div>

      <ModalNuevaReserva
        isOpen={showModalNueva}
        onClose={() => setShowModalNueva(false)}
        zonasData={zonasData}
        usuarios={usuarios}
        onSave={handleGuardarReserva}
      />

      <ModalGestionZona
        zona={zonaSeleccionada}
        reservas={reservasDeLaZona}
        onClose={() => setZonaSeleccionadaId(null)}
      />
    </div>
  );
}
