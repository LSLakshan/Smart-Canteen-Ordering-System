import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useSnackbar } from "notistack";
import { logout, getCurrentUser, isAdmin } from "../../utils/auth";
import logo from "../../assets/images/logo1.jpg";

const Navbar = ({ role = "user" }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { enqueueSnackbar } = useSnackbar();
  const user = getCurrentUser();
  const userIsAdmin = isAdmin();

  const handleLogout = () => {
    logout();
    enqueueSnackbar("Logged out successfully", { variant: "info" });
    navigate("/login");
  };

  const navLinks = userIsAdmin
    ? [
        { name: "Overview", path: "/admin" },
        { name: "Menu Management", path: "/admin/menu-management" },
        { name: "Orders Feed", path: "/admin/orders" },
      ]
    : [
        { name: "Home", path: "/home" },
        { name: "Breakfast 🍳", path: "/breakfast" },
        { name: "Lunch 🍛", path: "/lunch" },
        { name: "Dinner 🍽️", path: "/dinner" },
      ];

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo & Title */}
          <Link
            to={userIsAdmin ? "/admin" : "/home"}
            className="flex items-center gap-3 group focus:outline-none"
          >
            <div className="relative">
              <img
                src={logo}
                alt="Smart Canteen"
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl object-cover shadow-sm ring-2 ring-indigo-500/20 group-hover:scale-105 transition-transform"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
              <span className="absolute -bottom-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg sm:text-xl tracking-tight bg-gradient-to-r from-indigo-700 via-indigo-600 to-amber-600 bg-clip-text text-transparent">
                  Smart Canteen
                </span>
                {userIsAdmin ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                    Admin
                  </span>
                ) : (
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                    Student Portal
                  </span>
                )}
              </div>
              <span className="text-[11px] font-medium text-slate-400 hidden sm:block">
                Express Pre-Order & Parcel System
              </span>
            </div>
          </Link>

          {/* Navigation items for desktop */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1.5 rounded-xl border border-slate-200/60">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-white text-indigo-700 shadow-xs shadow-slate-200"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* User Profile & Actions */}
          <div className="flex items-center gap-3">
            {user && (
              <div className="flex items-center gap-2 sm:gap-3 pl-2 sm:pl-3 sm:border-l border-slate-200">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                  {getInitials(user?.name)}
                </div>
                <div className="hidden lg:flex flex-col text-left">
                  <span className="text-xs font-semibold text-slate-800 leading-tight">
                    {user?.name || "User"}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {user?.indexNo || user?.email || (userIsAdmin ? "Admin" : "")}
                  </span>
                </div>
              </div>
            )}

            <button
              onClick={handleLogout}
              title="Logout"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-700 hover:bg-rose-50 border border-rose-200/80 transition-all hover:border-rose-300 active:scale-95 cursor-pointer"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75"
                />
              </svg>
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Mobile quick navigation tabs */}
        <div className="flex md:hidden overflow-x-auto py-2 gap-1 border-t border-slate-100 scrollbar-none">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`whitespace-nowrap px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-indigo-600 text-white font-semibold"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
};

export default Navbar;

