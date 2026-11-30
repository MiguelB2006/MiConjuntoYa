import { CalendarPlus, X } from "lucide-react";
import { useEffect, useState } from "react";

export default function ModalNuevaReserva({
  isOpen,
  onClose,
  zonasData = [],
  usuarios = [],
  onSave,
}) {
  const [zonaId, setZonaId] = useState("");
  const [torre, setTorre] = useState("");
  const [apto, setApto] = useState("");
  const [fecha, setFecha] = useState("");
  const [horaInicio, setHoraInicio] = useState("08:00");
  const [horaFin, setHoraFin] = useState("10:00");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setError("");
      if (zonasData.length > 0) {
        const existe = zonasData.some((z) => String(z.id) === String(zonaId));
        if (!zonaId || !existe) {
          setZonaId(String(zonasData[0].id));
        }
      } else {
        setZonaId("");
      }
    }
  }, [isOpen, zonasData, zonaId]);

  if (!isOpen) return null;

  const formatoHoraBackend = (h) => (h && h.length === 5 ? `${h}:00` : h);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!zonaId || !fecha || !horaInicio || !horaFin) {
      setError("Completa la zona, la fecha y el horario.");
      return;
    }

    const listaResidentes = usuarios.filter(
      (u) => String(u.rol || "").toUpperCase() === "RESIDENTE",
    );
    const candidatos = listaResidentes.length > 0 ? listaResidentes : usuarios;

    const residenteEncontrado =
      candidatos.find(
        (u) =>
          torre.trim() &&
          apto.trim() &&
          String(u.torre || "")
            .trim()
            .toLowerCase() === torre.trim().toLowerCase() &&
          String(u.apartamento || u.apto || "")
            .trim()
            .toLowerCase() === apto.trim().toLowerCase(),
      ) || candidatos[0];

    if (!residenteEncontrado) {
      setError("No hay ningún residente registrado en la base de datos.");
      return;
    }

    const payloadBackend = {
      zona: { id: Number(zonaId) },
      usuario: { id: Number(residenteEncontrado.id) },
      fechaReserva: fecha,
      horaInicio: formatoHoraBackend(horaInicio),
      horaFin: formatoHoraBackend(horaFin),
      estado: "Pendiente",
    };

    try {
      setGuardando(true);
      setError("");
      await onSave(payloadBackend);
      setTorre("");
      setApto("");
      setFecha("");
      onClose();
    } catch (err) {
      setError(err.message || "No se pudo guardar la reserva");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-all">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/50">
          <h3 className="font-bold text-xl text-slate-800 flex items-center gap-2">
            <CalendarPlus className="text-orange-500" /> Crear Reserva Directa
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <form
          id="formReserva"
          onSubmit={handleSubmit}
          className="p-6 overflow-y-auto space-y-4"
        >
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">
              Zona a Reservar
            </label>
            <select
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 transition-all text-slate-700"
              value={zonaId}
              onChange={(e) => setZonaId(e.target.value)}
              disabled={zonasData.length === 0}
              required
            >
              {zonasData.length === 0 ? (
                <option value="">No hay zonas en la base de datos</option>
              ) : (
                zonasData.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.nombre}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-bold text-slate-700 mb-1">
                Torre
              </label>
              <input
                type="text"
                placeholder="Ej. 1"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 transition-all"
                value={torre}
                onChange={(e) => setTorre(e.target.value)}
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-bold text-slate-700 mb-1">
                Apartamento
              </label>
              <input
                type="text"
                placeholder="Ej. 402"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 transition-all"
                value={apto}
                onChange={(e) => setApto(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">
                Fecha
              </label>
              <input
                type="date"
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 transition-all text-slate-700"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">
                Hora Inicio
              </label>
              <input
                type="time"
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 transition-all text-slate-700"
                value={horaInicio}
                onChange={(e) => setHoraInicio(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">
                Hora Fin
              </label>
              <input
                type="time"
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 transition-all text-slate-700"
                value={horaFin}
                onChange={(e) => setHoraFin(e.target.value)}
                required
              />
            </div>
          </div>
        </form>

        <div className="p-5 border-t border-slate-100 flex flex-col sm:flex-row justify-end gap-3 bg-slate-50">
          <button
            onClick={onClose}
            type="button"
            className="w-full sm:w-auto px-5 py-2.5 text-slate-600 font-bold hover:bg-slate-200 rounded-xl transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="formReserva"
            disabled={guardando || zonasData.length === 0}
            className="w-full sm:w-auto px-5 py-2.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-bold rounded-xl transition-all shadow-sm"
          >
            {guardando ? "Guardando..." : "Guardar Reserva"}
          </button>
        </div>
      </div>
    </div>
  );
}
