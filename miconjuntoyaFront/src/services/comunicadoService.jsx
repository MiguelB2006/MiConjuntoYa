const API_URL = "http://localhost:8080/api/comunicados";

const comunicadoService = {
  obtenerComunicados: async () => {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error("Error al obtener los comunicados");
    }
    return await response.json();
  },

  obtenerComunicadoPorId: async (id) => {
    const response = await fetch(`${API_URL}/${id}`);
    if (!response.ok) {
      throw new Error("Error al obtener el comunicado");
    }
    return await response.json();
  },

  crearComunicado: async (nuevoComunicado) => {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(nuevoComunicado),
    });
    if (!response.ok) {
      throw new Error("Error al guardar el comunicado");
    }
    return await response.json();
  },

  eliminarComunicado: async (id) => {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      throw new Error("Error al eliminar el comunicado");
    }
  },
};

export default comunicadoService;
