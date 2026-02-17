import { Link, useNavigate } from "react-router-dom";
import api from "../config/api";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/cars", label: "Car" },
  { to: "/service-packages", label: "ServicePackage" },
  { to: "/payments", label: "Payment" },
  { to: "/reports", label: "Reports" },
];

function NavBar() {
  const navigate = useNavigate();
  const { setIsAuthenticated } = useAuth();

  async function handleLogout() {
    try {
      await api.post("/auth/logout");
    } catch (_error) {
    } finally {
      setIsAuthenticated(false);
      navigate("/login");
    }
  }

  return (
    <nav className="no-print border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="text-lg font-semibold text-brand-600">CWSMS</div>
        <div className="flex flex-wrap gap-2">
          {links.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-700 hover:bg-brand-50"
            >
              {item.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-md bg-brand-500 px-3 py-1.5 text-sm text-white hover:bg-brand-600"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default NavBar;
