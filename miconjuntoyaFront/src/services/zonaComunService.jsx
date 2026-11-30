const ZONAS_URL = "http://localhost:8080/api/zonas-comunes";
const RESERVAS_URL = "http://localhost:8080/api/reservas";
const USUARIOS_URL = "http://localhost:8080/api/usuarios";

async function parseResponse(res, fallbackMsg) {
  const rawText = await res.text().catch(() => "");

  if (!res.ok) {
    throw new Error(rawText || fallbackMsg);
  }

  if (!rawText || !rawText.trim()) {
    return null;
  }

  try {
    return JSON.parse(rawText);
  } catch {
    return rawText;
  }
}

export const zonaComunService = {
  async obtenerZonas() {
    const res = await fetch(ZONAS_URL);
    return parseResponse(res, "Error al cargar las zonas comunes");
  },

  async obtenerUsuarios() {
    const res = await fetch(USUARIOS_URL);
    return parseResponse(res, "Error al cargar los usuarios");
  },

  async obtenerReservas() {
    const res = await fetch(RESERVAS_URL);
    return parseResponse(res, "Error al cargar las reservas");
  },

  async crearReserva(reservaPayload) {
    const res = await fetch(RESERVAS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reservaPayload),
    });
    return parseResponse(
      res,
      "Error al guardar la reserva en la base de datos",
    );
  },

  async actualizarEstadoZona(idZona, nuevoEstado, zonaCompleta = null) {
    // Intenta PATCH /estado primero
    let res = await fetch(`${ZONAS_URL}/${idZona}/estado`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado: nuevoEstado }),
    });

    // Si /estado no existe (404/405), intenta PUT a /api/zonas-comunes/{id}
    if (res.status === 404 || res.status === 405) {
      const cuerpoPut = zonaCompleta
        ? {
            id: zonaCompleta.id,
            nombre: zonaCompleta.nombre,
            capacidad: zonaCompleta.capacidad,
            horarioApertura:
              zonaCompleta.horarioApertura ?? zonaCompleta.horario_apertura,
            horarioCierre:
              zonaCompleta.horarioCierre ?? zonaCompleta.horario_cierre,
            estado: nuevoEstado,
          }
        : { estado: nuevoEstado };

      res = await fetch(`${ZONAS_URL}/${idZona}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cuerpoPut),
      });
    }

    return parseResponse(res, "Error al actualizar el estado de la zona");
  },

  async eliminarReserva(idReserva) {
    const res = await fetch(`${RESERVAS_URL}/${idReserva}`, {
      method: "DELETE",
    });
    return parseResponse(res, "Error al eliminar la reserva");
  },
};
