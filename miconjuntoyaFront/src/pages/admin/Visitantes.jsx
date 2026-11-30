import { useState, useEffect, useMemo } from "react";
import { UserPlus, Search, RotateCcw, Trash2, X } from "lucide-react";
import visitanteService from "../../services/visitanteService.jsx";
import TablaVisitantes from "../../components/admin/visitantes/TablaVisitantes.jsx";
import ModalNuevoVisitante from "../../components/admin/visitantes/ModalNuevoVisitante.jsx";

function armarFechaHora(valorIngreso) {
  const ahora = new Date();
  const yyyy = ahora.getFullYear();
  const mm = String(ahora.getMonth() + 1).padStart(2, "0");
  const dd = String(ahora.getDate()).padStart(2, "0");
  const hoy = `${yyyy}-${mm}-${dd}`;

  if (!valorIngreso) {
    const hh = String(ahora.getHours()).padStart(2, "0");
    const min = String(ahora.getMinutes()).padStart(2, "0");
    return `${hoy}T${hh}:${min}:00`;
  }

  const texto = String(valorIngreso).trim();

  if (texto.includes("T") || texto.includes(" ")) {
    const limpio = texto.replace(" ", "T");
    return limpio.length === 16 ? `${limpio}:00` : limpio;
  }

  if (/^\d{2}:\d{2}(:\d{2})?$/.test(texto)) {
    return texto.length === 5 ? `${hoy}T${texto}:00` : `${hoy}T${texto}`;
  }

  return texto;
}

function normalizarTipoVisita(valorTipo) {
  const texto = String(valorTipo || "")
    .trim()
    .toLowerCase();

  if (texto.includes("fam")) return "Familiar";
  if (
    texto.includes("serv") ||
    texto.includes("domic") ||
    texto.includes("entreg") ||
    texto.includes("paq")
  ) {
    return "Servicio";
  }
  if (
    texto.includes("mant") ||
    texto.includes("obra") ||
    texto.includes("repar")
  ) {
    return "Mantenimiento";
  }
  return "Visita";
}

export default function Visitantes() {
  const [visitantes, setVisitantes] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Filtros
  const [busqueda, setBusqueda] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("Todos");
  const [filtroEstado, setFiltroEstado] = useState("Todos");

  // Pop-up de confirmación para ocultar/eliminar en la vista de admin
  const [visitaAEliminar, setVisitaAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError(null);

      const visitasData = await visitanteService.obtenerVisitas();
      setVisitantes(Array.isArray(visitasData) ? visitasData : []);

      try {
        const usuariosData = await visitanteService.obtenerUsuarios();
        setUsuarios(Array.isArray(usuariosData) ? usuariosData : []);
      } catch (errUsuarios) {
        console.error("Error cargando usuarios:", errUsuarios);
        setUsuarios([]);
      }
    } catch (err) {
      console.error("Error cargando visitas:", err);
      setError("No se pudieron cargar las visitas desde el servidor.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const visitantesFiltrados = useMemo(() => {
    return visitantes.filter((v) => {
      // Solo mostrar en la vista del admin los registros que no haya ocultado
      const visibleParaAdmin = v.visibleAdmin !== false;
      if (!visibleParaAdmin) return false;

      const cumpleTipo =
        filtroTipo === "Todos" ||
        String(v.tipo || "").toLowerCase() === filtroTipo.toLowerCase();

      const cumpleEstado =
        filtroEstado === "Todos" ||
        String(v.estado || "").toLowerCase() === filtroEstado.toLowerCase();

      const q = busqueda.trim().toLowerCase();
      const destinoStr = v.usuario
        ? `${v.usuario.nombre || ""} torre ${v.usuario.torre || ""} apto ${v.usuario.apartamento || ""}`
        : `torre ${v.torre || ""} apto ${v.apto || ""}`;

      const cumpleBusqueda =
        !q ||
        String(v.nombre || "")
          .toLowerCase()
          .includes(q) ||
        destinoStr.toLowerCase().includes(q);

      return cumpleTipo && cumpleEstado && cumpleBusqueda;
    });
  }, [visitantes, filtroTipo, filtroEstado, busqueda]);

  const limpiarFiltros = () => {
    setBusqueda("");
    setFiltroTipo("Todos");
    setFiltroEstado("Todos");
  };

  const handleGuardarVisita = async (datosModal) => {
    try {
      setError(null);

      const listaResidentes = usuarios.filter(
        (u) => String(u.rol || "").toUpperCase() === "RESIDENTE",
      );
      const candidatos =
        listaResidentes.length > 0 ? listaResidentes : usuarios;

      const residenteEncontrado =
        candidatos.find(
          (u) =>
            String(u.torre || "")
              .trim()
              .toLowerCase() ===
              String(datosModal.torre || "")
                .trim()
                .toLowerCase() &&
            String(u.apartamento || u.apto || "")
              .trim()
              .toLowerCase() ===
              String(datosModal.apto || "")
                .trim()
                .toLowerCase(),
        ) || candidatos[0];

      if (!residenteEncontrado) {
        setError(
          "No hay ningún usuario/residente registrado en la base de datos para asociar la visita.",
        );
        return;
      }

      const payload = {
        nombre: datosModal.nombre,
        tipo: normalizarTipoVisita(datosModal.tipo),
        fechaIngreso: armarFechaHora(datosModal.ingreso),
        estado: "En conjunto",
        visibleAdmin: true,
        usuario: { id: residenteEncontrado.id },
      };

      await visitanteService.registrarVisita(payload);
      setModalAbierto(false);
      await cargarDatos();
    } catch (err) {
      console.error("Error registrando visitante:", err);
      setError("No se pudo guardar el ingreso en el servidor.");
    }
  };

  const handleMarcarSalida = async (id) => {
    try {
      setError(null);
      await visitanteService.marcarSalida(id);
      await cargarDatos();
    } catch (err) {
      console.error("Error marcando salida:", err);
      setError("No se pudo marcar la salida del visitante.");
    }
  };

  const handleConfirmarEliminar = async () => {
    if (!visitaAEliminar) return;
    try {
      setEliminando(true);
      setError(null);
      await visitanteService.ocultarVisitaAdmin(visitaAEliminar.id);
      setVisitaAEliminar(null);
      await cargarDatos();
    } catch (err) {
      console.error("Error ocultando visita en admin:", err);
      setError("No se pudo quitar la visita de la lista del administrador.");
    } finally {
      setEliminando(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 bg-slate-50 h-full relative">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl lg:text-3xl font-bold text-slate-800">
            Control de Visitantes
          </h2>
          <p className="text-slate-500 mt-1">
            Registra ingresos, salidas y el destino de los visitantes en el
            conjunto.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalAbierto(true)}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all shadow-md"
        >
          <UserPlus size={18} /> Registrar Visitante
        </button>
      </div>

      {/* Barra de filtros */}
      <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="Buscar visitante o destino..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <select
          value={filtroTipo}
          onChange={(e) => setFiltroTipo(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="Todos">Tipo: Todos</option>
          <option value="Familiar">Familiar</option>
          <option value="Servicio">Servicio</option>
          <option value="Visita">Visita</option>
          <option value="Mantenimiento">Mantenimiento</option>
        </select>

        <select
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="Todos">Salida / Estado: Todos</option>
          <option value="En conjunto">En conjunto</option>
          <option value="Salió">Salió</option>
        </select>

        <button
          type="button"
          onClick={limpiarFiltros}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 hover:bg-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition-colors"
        >
          <RotateCcw size={15} /> Limpiar filtros
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {cargando ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-500">
          Cargando visitantes...
        </div>
      ) : (
        <TablaVisitantes
          visitantes={visitantesFiltrados}
          onMarcarSalida={handleMarcarSalida}
          onSolicitarEliminar={(visita) => setVisitaAEliminar(visita)}
        />
      )}

      <ModalNuevoVisitante
        isOpen={modalAbierto}
        onClose={() => setModalAbierto(false)}
        onSave={handleGuardarVisita}
      />

      {visitaAEliminar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-100">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                  <Trash2 size={20} />
                </div>
                <h3 className="text-lg font-bold text-slate-800">
                  ¿Quitar de la lista?
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setVisitaAEliminar(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            <p className="mt-3 text-sm text-slate-600">
              ¿Quieres quitar a{" "}
              <span className="font-bold text-slate-800">
                {visitaAEliminar.nombre}
              </span>{" "}
              de tu vista de administración? El registro seguirá conservándose
              en el historial del residente.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setVisitaAEliminar(null)}
                disabled={eliminando}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmarEliminar}
                disabled={eliminando}
                className="rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 px-4 py-2 text-sm font-bold text-white transition-colors"
              >
                {eliminando ? "Quitando..." : "Sí, quitar de mi vista"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
