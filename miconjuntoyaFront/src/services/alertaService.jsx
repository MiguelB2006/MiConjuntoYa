const ALERTAS_URL = "http://localhost:8080/api/alertas";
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

export const alertaService = {
  async obtenerAlertas() {
    const res = await fetch(ALERTAS_URL);
    return parseResponse(res, "Error al cargar las alertas de correspondencia");
  },

  async obtenerUsuarios() {
    const res = await fetch(USUARIOS_URL);
    return parseResponse(res, "Error al cargar los usuarios");
  },

  async registrarAlerta(payload) {
    const res = await fetch(ALERTAS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return parseResponse(res, "Error al registrar la llegada del paquete");
  },

  async marcarEntregado(id) {
    let res = await fetch(`${ALERTAS_URL}/${id}/entregar`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
    });

    if (res.status === 404 || res.status === 405) {
      res = await fetch(`${ALERTAS_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leida: true }),
      });
    }

    return parseResponse(res, "Error al marcar el paquete como entregado");
  },
};
