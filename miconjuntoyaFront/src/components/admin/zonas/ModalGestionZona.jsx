import { Calendar, Clock, User, X } from "lucide-react";

export default function ModalGestionZona({ zona, reservas = [], onClose }) {
  if (!zona) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-all">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="flex items-start justify-between p-5 border-b border-slate-100 bg-slate-50/60">
          <div className="flex items-start gap-3.5">
            <div
              className={`p-3 rounded-2xl ${zona.colorFondo || "bg-indigo-50"}`}
            >
              {zona.icono}
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-800">
                Gestión: {zona.nombre}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Aforo: {zona.aforo} | Horario: {zona.horario}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          <h4 className="text-sm font-bold text-slate-700">
            Reservas Programadas en esta Zona
          </h4>

          {reservas.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-400">
              No hay reservas activas para esta zona.
            </div>
          ) : (
            <div className="space-y-3">
              {reservas.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                >
                  <div className="space-y-1">
                    <p className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
                      <User size={15} className="text-indigo-500" />
                      {r.residente}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={13} /> {r.fecha || "Sin fecha"}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                        <Clock size={13} /> {r.horario}
                      </span>
                    </div>
                  </div>

                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 self-end sm:self-center">
                    {r.estado || "Programada"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-200 transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
