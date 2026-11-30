const API_URL = "http://localhost:8080/api";

const visitanteService = {
  obtenerVisitas: async () => {
    const res = await fetch(`${API_URL}/visitas`);
    if (!res.ok) throw new Error("Error al obtener visitas");
    return res.json();
  },

  obtenerUsuarios: async () => {
    const res = await fetch(`${API_URL}/usuarios`);
    if (!res.ok) throw new Error("Error al obtener usuarios");
    return res.json();
  },

  registrarVisita: async (payload) => {
    const res = await fetch(`${API_URL}/visitas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Error al registrar visita");
    return res.json();
  },

  marcarSalida: async (id) => {
    const res = await fetch(`${API_URL}/visitas/${id}/salida`, {
      method: "PUT",
    });
    if (!res.ok) throw new Error("Error al marcar salida");
    return res.json();
  },

  ocultarVisitaAdmin: async (id) => {
    const res = await fetch(`${API_URL}/visitas/${id}/ocultar-admin`, {
      method: "PUT",
    });
    if (!res.ok) throw new Error("Error al ocultar visita para admin");
    return res.json();
  },

  eliminarVisita: async (id) => {
    const res = await fetch(`${API_URL}/visitas/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Error al eliminar visita");
  },
};

export default visitanteService;
