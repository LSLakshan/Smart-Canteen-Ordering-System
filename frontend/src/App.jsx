import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { SnackbarProvider } from "notistack";
import Login from "./components/auth/Login";
import Signup from "./components/auth/Signup";
import Home from "./components/user/Home";
import Breakfast from "./components/user/Breakfast";
import Lunch from "./components/user/Lunch";
import Dinner from "./components/user/Dinner";
import AdminDashboard from "./components/admin/AdminDashboard";
import MenuManagement from "./components/admin/MenuManagement";
import OrdersManagement from "./components/admin/OrdersManagement";
import { isAuthenticated, getUserRole } from "./utils/auth";
import "./App.css";

// Protected Route component with role-based redirection
const ProtectedRoute = ({ children, requiredRole = null }) => {
  const authenticated = isAuthenticated();
  const userRole = getUserRole();

  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }

  // If a specific role is required and user doesn't have it, redirect based on their actual role
  if (requiredRole && userRole !== requiredRole) {
    if (userRole === "admin") {
      return <Navigate to="/admin" replace />;
    } else {
      return <Navigate to="/home" replace />;
    }
  }

  return children;
};

// Route component that redirects based on user role
const RoleBasedRedirect = () => {
  const authenticated = isAuthenticated();
  const userRole = getUserRole();

  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }

  if (userRole === "admin") {
    return <Navigate to="/admin" replace />;
  } else {
    return <Navigate to="/home" replace />;
  }
};

function App() {
  return (
    <SnackbarProvider
      maxSnack={3}
      anchorOrigin={{
        vertical: "top",
        horizontal: "right",
      }}
      autoHideDuration={3500}
    >
      <Router>
        <div className="min-h-screen bg-slate-50 text-slate-800 selection:bg-indigo-500 selection:text-white">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<RoleBasedRedirect />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Protected Role Redirects */}
            <Route path="/dashboard" element={<RoleBasedRedirect />} />

            {/* Admin Protected Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/menu-management"
              element={
                <ProtectedRoute requiredRole="admin">
                  <MenuManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/orders"
              element={
                <ProtectedRoute requiredRole="admin">
                  <OrdersManagement />
                </ProtectedRoute>
              }
            />

            {/* Student / User Protected Routes */}
            <Route
              path="/home"
              element={
                <ProtectedRoute requiredRole="user">
                  <Home />
                </ProtectedRoute>
              }
            />
            <Route
              path="/breakfast"
              element={
                <ProtectedRoute requiredRole="user">
                  <Breakfast />
                </ProtectedRoute>
              }
            />
            <Route
              path="/lunch"
              element={
                <ProtectedRoute requiredRole="user">
                  <Lunch />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dinner"
              element={
                <ProtectedRoute requiredRole="user">
                  <Dinner />
                </ProtectedRoute>
              }
            />

            {/* 404 Catch-All */}
            <Route path="*" element={<RoleBasedRedirect />} />
          </Routes>
        </div>
      </Router>
    </SnackbarProvider>
  );
}

export default App;
