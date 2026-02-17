import { Navigate, Route, Routes } from "react-router-dom";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import CarPage from "./pages/CarPage";
import ServicePackagePage from "./pages/ServicePackagePage";
import PaymentPage from "./pages/PaymentPage";
import ReportsPage from "./pages/ReportsPage";
import { useAuth } from "./context/AuthContext";

function ProtectedLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar />
      <main className="mx-auto max-w-6xl p-4 md:p-6">{children}</main>
    </div>
  );
}

function App() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/cars" replace /> : <LoginPage />}
      />
      <Route
        path="/cars"
        element={
          <ProtectedRoute>
            <ProtectedLayout>
              <CarPage />
            </ProtectedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/packages"
        element={
          <ProtectedRoute>
            <ProtectedLayout>
              <Navigate to="/service-packages" replace />
            </ProtectedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/service-packages"
        element={
          <ProtectedRoute>
            <ProtectedLayout>
              <ServicePackagePage />
            </ProtectedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/payments"
        element={
          <ProtectedRoute>
            <ProtectedLayout>
              <PaymentPage />
            </ProtectedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <ProtectedLayout>
              <ReportsPage />
            </ProtectedLayout>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to={isAuthenticated ? "/cars" : "/login"} replace />} />
    </Routes>
  );
}

export default App;
