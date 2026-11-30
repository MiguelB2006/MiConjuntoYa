import { useState } from "react";
import { Link } from "react-router-dom";
import { Lock, Mail, Home, ShieldAlert, ArrowLeft } from "lucide-react";
import usuarioService from "../../services/usuarioService.jsx";

export default function LoginResidente({ onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      const residente = await usuarioService.loginResidente(email, password);
      if (typeof onLoginSuccess === "function") {
        onLoginSuccess(residente);
      }
    } catch (err) {
      setError(err.message || "No se pudo iniciar sesión.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="bg-slate-900 px-8 py-6 text-white">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Home size={15} />
            <span>Portal de Residentes</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            MiConjunto<span className="text-emerald-400">Ya</span>
          </h1>
          <p className="text-slate-300 text-sm mt-1">
            Ingresa con tu correo y contraseña asignados a tu apartamento.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <ShieldAlert size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Correo del residente
            </label>
            <div className="relative">
              <Mail
                size={18}
                className="text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="residente@correo.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Contraseña
            </label>
            <div className="relative">
              <Lock
                size={18}
                className="text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold shadow-md transition-colors"
          >
            {cargando ? "Verificando..." : "Entrar a mi apartamento"}
          </button>

          <div className="pt-2 border-t border-slate-100 flex justify-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-700 transition-colors"
            >
              <ArrowLeft size={14} /> Ir al Panel de Administrador
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
