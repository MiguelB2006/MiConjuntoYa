const API_URL = "http://localhost:8080/api/pqrs";

const pqrsService = {
  obtenerPqrs: async () => {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Error al obtener las PQRS");
    return await response.json();
  },

  atenderPqrs: async (id, datosActualizados) => {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datosActualizados),
    });
    if (!response.ok) throw new Error("Error al actualizar la PQRS");
    return await response.json();
  },

  eliminarPqrs: async (id) => {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Error al eliminar la PQRS");
  },
};

export default pqrsService;
