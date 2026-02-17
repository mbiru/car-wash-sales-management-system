import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../config/api";
import { useAuth } from "../context/AuthContext";

function LoginPage() {
  const navigate = useNavigate();
  const { setIsAuthenticated } = useAuth();

  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.username || !form.password) {
      setError("Username and password are required.");
      return;
    }

    setLoading(true);
    try {
      await api.post("/auth/login", form);
      setIsAuthenticated(true);
      navigate("/cars");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h1 className="mb-6 text-center text-2xl font-semibold text-slate-800">
          Car Washing Sales Management System
        </h1>

        <label className="mb-2 block text-sm text-slate-700">Username</label>
        <input
          type="text"
          value={form.username}
          onChange={(event) => setForm({ ...form, username: event.target.value })}
          className="mb-4 w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand-500"
        />

        <label className="mb-2 block text-sm text-slate-700">Password</label>
        <input
          type="password"
          value={form.password}
          onChange={(event) => setForm({ ...form, password: event.target.value })}
          className="mb-4 w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-brand-500"
        />

        {error ? <p className="mb-3 text-sm text-red-600">{error}</p> : null}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-brand-500 px-4 py-2 text-white hover:bg-brand-600 disabled:opacity-60"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}

export default LoginPage;
