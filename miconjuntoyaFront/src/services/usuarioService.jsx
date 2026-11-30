const API_URL = "http://localhost:8080/api/usuarios";
const ADMIN_SESSION_KEY = "miconjuntoya_admin_auth";
const RESIDENTE_SESSION_KEY = "miconjuntoya_residente_auth";

export const usuarioService = {
  loginAdmin: async (email, password) => {
    const response = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(
        data.message || "Error al iniciar sesión como administrador",
      );
    }

    localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(data));
    return data;
  },

  obtenerAdminActual: () => {
    try {
      const raw = localStorage.getItem(ADMIN_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.rol === "ADMIN" ? parsed : null;
    } catch {
      return null;
    }
  },

  cerrarSesionAdmin: () => {
    localStorage.removeItem(ADMIN_SESSION_KEY);
  },

  loginResidente: async (email, password) => {
    const response = await fetch(`${API_URL}/login-residente`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || "Error al iniciar sesión como residente");
    }

    localStorage.setItem(RESIDENTE_SESSION_KEY, JSON.stringify(data));
    return data;
  },

  obtenerResidenteActual: () => {
    try {
      const raw = localStorage.getItem(RESIDENTE_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.rol === "RESIDENTE" ? parsed : null;
    } catch {
      return null;
    }
  },

  cerrarSesionResidente: () => {
    localStorage.removeItem(RESIDENTE_SESSION_KEY);
  },

  obtenerUsuarios: async () => {
    const response = await fetch(API_URL);
    const data = await response.json().catch(() => []);
    if (!response.ok) {
      throw new Error(data.message || "No se pudieron cargar los usuarios");
    }
    return data;
  },

  obtenerUsuarioPorId: async (id) => {
    const response = await fetch(`${API_URL}/${id}`);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || "No se pudo obtener el usuario");
    }
    return data;
  },

  guardarUsuario: async (usuario) => {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(usuario),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || "No se pudo registrar el usuario");
    }
    return data;
  },

  actualizarUsuario: async (id, usuario) => {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(usuario),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || "No se pudo actualizar el usuario");
    }
    return data;
  },

  eliminarUsuario: async (id) => {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.message || "No se pudo eliminar el usuario");
    }
  },
};

export default usuarioService;
