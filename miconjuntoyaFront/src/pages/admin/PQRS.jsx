import { useEffect, useMemo, useState } from "react";
import pqrsService from "../../services/pqrsService.jsx";
import TablaPQRS from "../../components/admin/pqrs/TablaPQRS.jsx";
import ModalAtenderPQRS from "../../components/admin/pqrs/ModalAtenderPQRS.jsx";

export default function PQRS() {
  const [listaPqrs, setListaPqrs] = useState([]);
  const [pqrsSeleccionada, setPqrsSeleccionada] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const cargarPqrs = async () => {
    try {
      setCargando(true);
      setError(null);
      const data = await pqrsService.obtenerPqrs();
      const lista = Array.isArray(data) ? data : [];
      lista.sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
      setListaPqrs(lista);
    } catch (err) {
      console.error("Error cargando PQRS:", err);
      setError("No se pudieron cargar las PQRS desde el servidor.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarPqrs();
  }, []);

  const handleGuardarAtencion = async (
    id,
    nuevoEstado,
    respuestaAdmin = "",
  ) => {
    try {
      setError(null);
      const payload = {
        estado: nuevoEstado,
        ...(respuestaAdmin ? { respuesta: respuestaAdmin } : {}),
      };
      await pqrsService.atenderPqrs(id, payload);
      await cargarPqrs();
      setPqrsSeleccionada(null);
    } catch (err) {
      console.error("Error al guardar atención de PQR:", err);
      throw err;
    }
  };

  const pqrsFormateadas = useMemo(() => {
    return listaPqrs.map((item) => ({
      ...item,
      residente: item.usuario?.nombre || "Residente",
      torre: item.usuario?.torre || "",
      apto: item.usuario?.apartamento || "",
      tipo: item.tipo || "Peticion",
      asunto: item.asunto || "",
      descripcion: item.descripcion || "",
      fecha: item.fechaCreacion || "Sin fecha",
      estado: item.estado || "Pendiente",
    }));
  }, [listaPqrs]);

  const pqrsFiltradas = useMemo(() => {
    return pqrsFormateadas.filter((item) => {
      const coincideEstado =
        !filtroEstado ||
        String(item.estado).toLowerCase() === filtroEstado.toLowerCase() ||
        (filtroEstado === "En revisión" &&
          String(item.estado).toLowerCase() === "en revision");

      const q = busqueda.trim().toLowerCase();
      const coincideBusqueda =
        !q ||
        String(item.id || "")
          .toLowerCase()
          .includes(q) ||
        String(item.asunto || "")
          .toLowerCase()
          .includes(q) ||
        String(item.residente || "")
          .toLowerCase()
          .includes(q) ||
        String(item.torre || "")
          .toLowerCase()
          .includes(q) ||
        String(item.apto || "")
          .toLowerCase()
          .includes(q);

      return coincideEstado && coincideBusqueda;
    });
  }, [pqrsFormateadas, busqueda, filtroEstado]);

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 bg-slate-50 h-full">
      <div className="mb-6">
        <h2 className="text-2xl lg:text-3xl font-bold text-slate-800">
          Gestión de PQRS
        </h2>
        <p className="text-slate-500 mt-1">
          Consulta, revisa y resuelve las peticiones, quejas, reclamos y
          sugerencias.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {cargando ? (
        <p className="text-sm text-slate-400">Cargando PQRS...</p>
      ) : (
        <TablaPQRS
          pqrsList={pqrsFiltradas}
          busqueda={busqueda}
          setBusqueda={setBusqueda}
          filtroEstado={filtroEstado}
          setFiltroEstado={setFiltroEstado}
          onAtender={(item) => setPqrsSeleccionada(item)}
        />
      )}

      <ModalAtenderPQRS
        pqrs={pqrsSeleccionada}
        onClose={() => setPqrsSeleccionada(null)}
        onActualizarEstado={handleGuardarAtencion}
        onActualizado={cargarPqrs}
      />
    </div>
  );
}
