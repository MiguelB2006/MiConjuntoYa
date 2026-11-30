import { Clock, CheckCircle, LogOut, Trash2 } from "lucide-react";

export default function TablaVisitantes({
  visitantes = [],
  onMarcarSalida,
  onSolicitarEliminar,
}) {
  const getEstadoBadge = (estado) => {
    return estado === "En conjunto"
      ? "bg-emerald-100 text-emerald-700 border-emerald-200"
      : "bg-slate-100 text-slate-600 border-slate-200";
  };

  const formatDestino = (v) => {
    if (v.usuario) {
      const torre = v.usuario.torre || v.torre || "-";
      const apto = v.usuario.apartamento || v.usuario.apto || v.apto || "-";
      const residente = v.usuario.nombre ? ` (${v.usuario.nombre})` : "";
      return `Torre ${torre} - Apto ${apto}${residente}`;
    }
    return `Torre ${v.torre || "-"} - Apto ${v.apto || "-"}`;
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-max">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-sm">
              <th className="p-4 font-bold whitespace-nowrap">Visitante</th>
              <th className="p-4 font-bold whitespace-nowrap">Destino</th>
              <th className="p-4 font-bold whitespace-nowrap">Tipo</th>
              <th className="p-4 font-bold whitespace-nowrap">Hora Ingreso</th>
              <th className="p-4 font-bold whitespace-nowrap">Estado</th>
              <th className="p-4 font-bold text-center whitespace-nowrap">
                Acción
              </th>
            </tr>
          </thead>
          <tbody>
            {visitantes.length > 0 ? (
              visitantes.map((v) => (
                <tr
                  key={v.id}
                  className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors"
                >
                  <td className="p-4 font-bold text-slate-800 whitespace-nowrap">
                    {v.nombre}
                  </td>
                  <td className="p-4 text-slate-600 whitespace-nowrap">
                    {formatDestino(v)}
                  </td>
                  <td className="p-4 text-slate-600 whitespace-nowrap">
                    {v.tipo}
                  </td>
                  <td className="p-4 text-slate-600 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <Clock size={16} className="text-slate-400" />{" "}
                      {v.fechaIngreso || v.ingreso || "-"}
                    </div>
                  </td>
                  <td className="p-4 whitespace-nowrap">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border inline-block ${getEstadoBadge(v.estado)}`}
                    >
                      {v.estado}
                    </span>
                  </td>
                  <td className="p-4 text-center whitespace-nowrap">
                    <div className="inline-flex items-center justify-center gap-2">
                      {v.estado === "En conjunto" ? (
                        <button
                          type="button"
                          onClick={() => onMarcarSalida(v.id)}
                          className="text-rose-500 hover:bg-rose-50 px-3 py-1.5 rounded-lg text-sm font-bold transition-colors flex items-center gap-1.5"
                        >
                          <LogOut size={16} /> Marcar Salida
                        </button>
                      ) : (
                        <span className="text-slate-400 text-sm font-medium flex items-center gap-1.5 px-2">
                          <CheckCircle size={16} /> Finalizado
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => onSolicitarEliminar(v)}
                        className="text-slate-500 hover:text-rose-600 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg text-sm font-bold transition-colors flex items-center gap-1"
                        title="Eliminar visita"
                      >
                        <Trash2 size={16} /> Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="6"
                  className="p-8 text-center text-slate-500 font-medium"
                >
                  No se encontraron visitantes.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
