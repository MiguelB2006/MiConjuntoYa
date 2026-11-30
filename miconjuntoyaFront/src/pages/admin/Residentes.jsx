import { useEffect, useMemo, useState } from "react";
import {
  UserPlus,
  Search,
  Pencil,
  Trash2,
  Building2,
  Mail,
  X,
  RotateCcw,
} from "lucide-react";
import { usuarioService } from "../../services/usuarioService.jsx";

const FORM_INICIAL = {
  nombre: "",
  email: "",
  password: "",
  torre: "",
  apartamento: "",
};

export default function Residentes() {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [residenteAEliminar, setResidenteAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  const cargarResidentes = async () => {
    try {
      setError("");
      setCargando(true);
      const data = await usuarioService.obtenerUsuarios();
      const lista = Array.isArray(data) ? data : [];
      const soloResidentes = lista.filter(
        (u) => String(u.rol || "RESIDENTE").toUpperCase() === "RESIDENTE",
      );
      setUsuarios(soloResidentes.length > 0 ? soloResidentes : lista);
    } catch (err) {
      setError(err.message || "No se pudieron cargar los residentes.");
      setUsuarios([]);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarResidentes();
  }, []);

  const cancelarEdicion = () => {
    setEditandoId(null);
    setForm(FORM_INICIAL);
    setError("");
  };

  const handleIniciarEdicion = (residente) => {
    setEditandoId(residente.id);
    setMensaje("");
    setError("");
    setForm({
      nombre: residente.nombre || "",
      email: residente.email || "",
      password: "",
      torre: residente.torre || "",
      apartamento: residente.apartamento || residente.apto || "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nombre.trim() || !form.email.trim()) return;

    try {
      setGuardando(true);
      setError("");
      setMensaje("");

      if (editandoId) {
        const payloadUpdate = {
          nombre: form.nombre.trim(),
          email: form.email.trim(),
          rol: "RESIDENTE",
          torre: form.torre.trim(),
          apartamento: form.apartamento.trim(),
        };
        if (form.password.trim()) {
          payloadUpdate.password = form.password.trim();
        }
        await usuarioService.actualizarResidente(editandoId, payloadUpdate);
        setMensaje("Datos del residente actualizados correctamente.");
      } else {
        const payloadCreate = {
          nombre: form.nombre.trim(),
          email: form.email.trim(),
          password: form.password.trim() || "123456",
          rol: "RESIDENTE",
          torre: form.torre.trim(),
          apartamento: form.apartamento.trim(),
        };
        await usuarioService.registrarResidente(payloadCreate);
        setMensaje("Residente registrado correctamente.");
      }

      setEditandoId(null);
      setForm(FORM_INICIAL);
      await cargarResidentes();
    } catch (err) {
      setError(err.message || "No se pudo guardar el residente.");
    } finally {
      setGuardando(false);
    }
  };

  const handleConfirmarEliminar = async () => {
    if (!residenteAEliminar) return;
    try {
      setEliminando(true);
      setError("");
      await usuarioService.eliminarResidente(residenteAEliminar.id);
      if (editandoId === residenteAEliminar.id) {
        cancelarEdicion();
      }
      setResidenteAEliminar(null);
      await cargarResidentes();
    } catch (err) {
      setError(err.message || "No se pudo eliminar el residente.");
    } finally {
      setEliminando(false);
    }
  };

  const residentesFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return usuarios;
    return usuarios.filter((u) => {
      const apto = u.apartamento || u.apto || "";
      return (
        String(u.nombre || "")
          .toLowerCase()
          .includes(q) ||
        String(u.email || "")
          .toLowerCase()
          .includes(q) ||
        String(u.torre || "")
          .toLowerCase()
          .includes(q) ||
        String(apto).toLowerCase().includes(q)
      );
    });
  }, [usuarios, busqueda]);

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 bg-slate-50 h-full relative">
      <div className="mb-8">
        <h2 className="text-2xl lg:text-3xl font-bold text-slate-800">
          Gestión de Residentes
        </h2>
        <p className="text-slate-500 mt-1">
          Registra nuevos residentes o actualiza su torre y apartamento en caso
          de mudanza.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {mensaje && (
        <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          {mensaje}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* FORMULARIO REGISTRO / ACTUALIZACIÓN */}
        <div className="xl:col-span-1">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 sticky top-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                  {editandoId ? <Pencil size={18} /> : <UserPlus size={20} />}
                </div>
                {editandoId ? "Actualizar Residente" : "Registrar Residente"}
              </h3>

              {editandoId && (
                <button
                  type="button"
                  onClick={cancelarEdicion}
                  className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-700 px-2.5 py-1.5 rounded-lg bg-slate-100"
                >
                  <RotateCcw size={13} /> Cancelar
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  Nombre Completo
                </label>
                <input
                  type="text"
                  placeholder="Ej. Carlos Mendoza"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  required
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  placeholder="residente@miconjuntoya.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold text-slate-700 mb-1">
                    Torre
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. 1"
                    value={form.torre}
                    onChange={(e) =>
                      setForm({ ...form, torre: e.target.value })
                    }
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-bold text-slate-700 mb-1">
                    Apartamento
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. 402"
                    value={form.apartamento}
                    onChange={(e) =>
                      setForm({ ...form, apartamento: e.target.value })
                    }
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  {editandoId
                    ? "Nueva Contraseña (opcional)"
                    : "Contraseña Inicial"}
                </label>
                <input
                  type="password"
                  placeholder={
                    editandoId
                      ? "Déjala vacía para mantener la actual"
                      : "Mínimo 6 caracteres"
                  }
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={guardando}
                className="w-full mt-2 flex justify-center items-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl font-bold transition-all shadow-md"
              >
                {editandoId ? <Pencil size={17} /> : <UserPlus size={18} />}
                {guardando
                  ? "Guardando..."
                  : editandoId
                    ? "Guardar Cambios"
                    : "Registrar Residente"}
              </button>
            </form>
          </div>
        </div>

        {/* LISTADO DE RESIDENTES */}
        <div className="xl:col-span-2">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 mb-6 flex items-center gap-3">
            <Search className="text-slate-400 shrink-0" size={20} />
            <input
              type="text"
              placeholder="Buscar por nombre, correo, torre o apartamento..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full bg-transparent outline-none text-slate-700"
            />
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-max">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-sm">
                    <th className="p-4 font-bold whitespace-nowrap">
                      Residente
                    </th>
                    <th className="p-4 font-bold whitespace-nowrap">
                      Ubicación
                    </th>
                    <th className="p-4 font-bold whitespace-nowrap">Correo</th>
                    <th className="p-4 font-bold text-center whitespace-nowrap">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {cargando ? (
                    <tr>
                      <td
                        colSpan="4"
                        className="p-8 text-center text-slate-400 text-sm"
                      >
                        Cargando residentes...
                      </td>
                    </tr>
                  ) : residentesFiltrados.length === 0 ? (
                    <tr>
                      <td
                        colSpan="4"
                        className="p-8 text-center text-slate-500 font-medium"
                      >
                        No se encontraron residentes.
                      </td>
                    </tr>
                  ) : (
                    residentesFiltrados.map((u) => {
                      const apto = u.apartamento || u.apto || "-";
                      return (
                        <tr
                          key={u.id}
                          className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors"
                        >
                          <td className="p-4 font-bold text-slate-800 whitespace-nowrap">
                            {u.nombre}
                          </td>
                          <td className="p-4 text-slate-600 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 text-sm font-medium">
                              <Building2 size={15} className="text-slate-400" />
                              Torre {u.torre || "-"} · Apto {apto}
                            </span>
                          </td>
                          <td className="p-4 text-slate-600 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 text-sm">
                              <Mail size={15} className="text-slate-400" />
                              {u.email}
                            </span>
                          </td>
                          <td className="p-4 text-center whitespace-nowrap">
                            <div className="inline-flex items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleIniciarEdicion(u)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors"
                              >
                                <Pencil size={14} /> Editar
                              </button>
                              <button
                                type="button"
                                onClick={() => setResidenteAEliminar(u)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
                              >
                                <Trash2 size={14} /> Eliminar
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* POP-UP DE CONFIRMACIÓN */}
      {residenteAEliminar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-100">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                  <Trash2 size={20} />
                </div>
                <h3 className="text-lg font-bold text-slate-800">
                  ¿Eliminar residente?
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setResidenteAEliminar(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            <p className="mt-3 text-sm text-slate-600">
              ¿Estás seguro de que quieres eliminar a{" "}
              <span className="font-bold text-slate-800">
                {residenteAEliminar.nombre}
              </span>
              ?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setResidenteAEliminar(null)}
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
                {eliminando ? "Eliminando..." : "Sí, eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
