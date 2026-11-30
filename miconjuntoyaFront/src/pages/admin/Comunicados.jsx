import { useEffect, useState } from "react";
import { Megaphone, Send, Clock, Trash2 } from "lucide-react";

const API_COMUNICADOS = "http://localhost:8080/api/comunicados";

function esUrgente(item) {
  if (typeof item?.urgente === "boolean") return item.urgente;
  const valor = String(
    item?.importancia || item?.prioridad || item?.nivel || "",
  ).toLowerCase();
  return valor.includes("urgent") || valor.includes("alta");
}

export default function Comunicados() {
  const [comunicados, setComunicados] = useState([]);
  const [titulo, setTitulo] = useState("");
  const [importancia, setImportancia] = useState("Normal");
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(true);
  const [publicando, setPublicando] = useState(false);
  const [aviso, setAviso] = useState(null);

  const cargarComunicados = async () => {
    try {
      setCargando(true);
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
      setAviso({
        tipo: "error",
        texto: "No se pudo cargar el historial de comunicados.",
      });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarComunicados();
  }, []);

  const handlePublicar = async (e) => {
    e.preventDefault();
    setAviso(null);

    if (!titulo.trim() || !mensaje.trim()) {
      setAviso({
        tipo: "error",
        texto: "Completa el título y el mensaje del comunicado.",
      });
      return;
    }

    setPublicando(true);
    try {
      const payload = {
        titulo: titulo.trim(),
        importancia,
        urgente: importancia === "Urgente",
        mensaje: mensaje.trim(),
      };

      const res = await fetch(API_COMUNICADOS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(
          errData.message || "No se pudo publicar el comunicado.",
        );
      }

      setTitulo("");
      setImportancia("Normal");
      setMensaje("");
      setAviso({
        tipo: "ok",
        texto: "Comunicado publicado en el muro de los residentes.",
      });

      await cargarComunicados();
    } catch (err) {
      setAviso({ tipo: "error", texto: err.message });
    } finally {
      setPublicando(false);
    }
  };

  const handleEliminar = async (id) => {
    try {
      const res = await fetch(`${API_COMUNICADOS}/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        throw new Error("No se pudo eliminar el comunicado.");
      }
      await cargarComunicados();
    } catch (err) {
      console.error("Error eliminando comunicado:", err);
      setAviso({ tipo: "error", texto: err.message });
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 bg-slate-50 h-full">
      <div className="mb-8">
        <h2 className="text-2xl lg:text-3xl font-bold text-slate-800">
          Comunicados Oficiales
        </h2>
        <p className="text-slate-500 mt-1">
          Publica información importante que será visible en el muro de todos
          los residentes.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Formulario Nuevo Comunicado */}
        <form
          onSubmit={handlePublicar}
          className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5 h-fit"
        >
          <div className="flex items-center gap-2.5 font-bold text-slate-800">
            <Megaphone size={18} className="text-indigo-600" />
            <span>Nuevo Comunicado</span>
          </div>

          {aviso && (
            <div
              className={`px-4 py-2.5 rounded-xl text-sm font-medium ${
                aviso.tipo === "ok"
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-rose-50 text-rose-700 border border-rose-200"
              }`}
            >
              {aviso.texto}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Título del Anuncio
            </label>
            <input
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej. Corte de Agua Programado"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Nivel de Importancia
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setImportancia("Normal")}
                className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  importancia === "Normal"
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                Normal
              </button>
              <button
                type="button"
                onClick={() => setImportancia("Urgente")}
                className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  importancia === "Urgente"
                    ? "bg-rose-600 text-white border-rose-600"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                Urgente
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Mensaje
            </label>
            <textarea
              rows={4}
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              placeholder="Escribe el cuerpo del comunicado detalladamente..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={publicando}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Send size={16} />
            <span>{publicando ? "Publicando..." : "Publicar Ahora"}</span>
          </button>
        </form>

        {/* Historial de Publicaciones */}
        <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 h-fit">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-bold text-lg text-slate-800">
              Historial de Publicaciones
            </h3>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">
              {comunicados.length} Publicados
            </span>
          </div>

          {cargando ? (
            <p className="text-sm text-slate-400 py-6">Cargando...</p>
          ) : comunicados.length === 0 ? (
            <p className="text-sm text-slate-400 py-6">
              Aún no hay comunicados publicados.
            </p>
          ) : (
            <div className="space-y-3">
              {comunicados.map((item) => {
                const urgente = esUrgente(item);
                const cuerpo =
                  item.mensaje || item.contenido || item.descripcion || "";
                const fechaTexto =
                  item.fechaCreacion ||
                  item.fechaPublicacion ||
                  item.fecha_creacion ||
                  item.fecha ||
                  "Reciente";

                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-sm text-slate-800">
                          {item.titulo || "Comunicado"}
                        </h4>
                        {urgente && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-rose-100 text-rose-700">
                            URGENTE
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{cuerpo}</p>
                      <p className="text-[11px] text-slate-400 mt-2 flex items-center gap-1">
                        <Clock size={12} />
                        <span>Publicado: {fechaTexto}</span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleEliminar(item.id)}
                      aria-label="Eliminar comunicado"
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 size={16} />
                    </button>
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
