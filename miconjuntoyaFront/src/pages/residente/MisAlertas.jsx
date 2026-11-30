import { useEffect, useState, useCallback } from "react";
import { Bell, Package, Clock, CheckCircle2, RefreshCw } from "lucide-react";

const API_ALERTAS = "http://localhost:8080/api/alertas";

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

function normalizarUbicacion(valor) {
  return String(valor ?? "")
    .trim()
    .toLowerCase()
    .replace(/^(torre|t|apto|apartamento)\s*/i, "");
}

function esPaqueteRecogido(alerta) {
  if (
    alerta?.recogido === true ||
    alerta?.entregado === true ||
    alerta?.finalizado === true
  ) {
    return true;
  }

  const estado = String(alerta?.estado ?? "")
    .trim()
    .toLowerCase();

  return (
    estado.includes("recog") ||
    estado.includes("entreg") ||
    estado.includes("finaliz") ||
    estado.includes("cerrad") ||
    estado.includes("complet") ||
    estado.includes("retir")
  );
}

export default function MisAlertas({ residente }) {
  const [alertas, setAlertas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState(null);

  const cargarMisAlertas = useCallback(
    async ({ silencioso = false } = {}) => {
      if (silencioso) {
        setActualizando(true);
      } else {
        setCargando(true);
      }
      setError(null);

      try {
        const res = await fetch(`${API_ALERTAS}?_t=${Date.now()}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          throw new Error(
            "No se pudieron cargar tus alertas de correspondencia.",
          );
        }

        const data = await res.json();
        const lista = Array.isArray(data) ? data : [];

        const filtradas = lista.filter((item) => {
          if (!residente) return true;

          const mismoUsuario =
            residente.id != null &&
            item.usuario?.id != null &&
            Number(item.usuario.id) === Number(residente.id);

          const torreItem = normalizarUbicacion(
            item.torre ?? item.usuario?.torre,
          );
          const aptoItem = normalizarUbicacion(
            item.apartamento ?? item.apto ?? item.usuario?.apartamento,
          );

          const torreRes = normalizarUbicacion(residente.torre);
          const aptoRes = normalizarUbicacion(residente.apartamento);

          const mismaUbicacion =
            torreRes &&
            aptoRes &&
            torreItem === torreRes &&
            aptoItem === aptoRes;

          const nombreRes = String(residente.nombre ?? "")
            .trim()
            .toLowerCase();
          const nombreDest = String(
            item.residente ?? item.destinatario ?? item.usuario?.nombre ?? "",
          )
            .trim()
            .toLowerCase();
          const mismoNombre =
            nombreRes && nombreDest && nombreRes === nombreDest;

          return mismoUsuario || mismaUbicacion || mismoNombre;
        });

        filtradas.sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
        setAlertas(filtradas);
      } catch (err) {
        console.error("Error cargando alertas:", err);
        setError(err.message || "Error al cargar las alertas de paquetes.");
      } finally {
        setCargando(false);
        setActualizando(false);
      }
    },
    [residente],
  );

  useEffect(() => {
    cargarMisAlertas();

    const intervalo = setInterval(() => {
      cargarMisAlertas({ silencioso: true });
    }, 10000);

    const alVolverAtras = () => {
      if (document.visibilityState === "visible") {
        cargarMisAlertas({ silencioso: true });
      }
    };

    window.addEventListener("focus", alVolverAtras);
    document.addEventListener("visibilitychange", alVolverAtras);

    return () => {
      clearInterval(intervalo);
      window.removeEventListener("focus", alVolverAtras);
      document.removeEventListener("visibilitychange", alVolverAtras);
    };
  }, [cargarMisAlertas]);

  const pendientesCount = alertas.filter((a) => !esPaqueteRecogido(a)).length;

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 bg-slate-50 h-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl lg:text-3xl font-bold text-slate-800">
            Mis Alertas y Paquetes
          </h2>
          <p className="text-slate-500 mt-1">
            Consulta los paquetes y correspondencia recibidos en portería para
            tu apartamento.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
            <Bell size={15} />
            <span>
              {pendientesCount}{" "}
              {pendientesCount === 1
                ? "paquete pendiente por recoger"
                : "paquetes pendientes por recoger"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => cargarMisAlertas({ silencioso: true })}
            disabled={actualizando}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw
              size={14}
              className={actualizando ? "animate-spin" : ""}
            />
            <span>{actualizando ? "Actualizando..." : "Actualizar"}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {cargando ? (
        <p className="text-sm text-slate-400">Cargando tus alertas...</p>
      ) : alertas.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400 text-sm">
          No tienes paquetes ni alertas registradas en portería.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {alertas.map((alerta) => {
            const recogido = esPaqueteRecogido(alerta);
            const estadoTexto =
              alerta.estado || (recogido ? "Recogido" : "Pendiente");

            const tipoPaquete =
              alerta.tipoPaquete ||
              alerta.tipo_paquete ||
              alerta.tipo ||
              "Paquete / Correspondencia";
            const empresa =
              alerta.empresaTransportadora ||
              alerta.empresa_transportadora ||
              alerta.empresa ||
              "";
            const fechaTexto = formatearFecha(
              alerta.fechaRecepcion ||
                alerta.fecha_recepcion ||
                alerta.fechaCreacion ||
                alerta.fecha,
            );

            return (
              <div
                key={alerta.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          recogido
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-amber-50 text-amber-600"
                        }`}
                      >
                        <Package size={20} />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-slate-800">
                          {tipoPaquete}
                        </h3>
                        <p className="text-xs text-slate-500">
                          Torre {alerta.torre || residente?.torre || "-"} · Apto{" "}
                          {alerta.apartamento ||
                            alerta.apto ||
                            residente?.apartamento ||
                            "-"}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${
                        recogido
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {recogido ? (
                        <CheckCircle2 size={12} />
                      ) : (
                        <Clock size={12} />
                      )}
                      {estadoTexto}
                    </span>
                  </div>

                  {empresa && (
                    <p className="text-xs text-slate-600 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                      Transportadora: <strong>{empresa}</strong>
                    </p>
                  )}

                  {alerta.mensaje && (
                    <p className="text-xs text-slate-600">{alerta.mensaje}</p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium pt-2 border-t border-slate-100">
                  <Clock size={12} />
                  <span>Recepción: {fechaTexto}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
