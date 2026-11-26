import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useSnackbar } from "notistack";
import { API_BASE_URL } from "../../config";
import Navbar from "../common/Navbar";

const AdminDashboard = () => {
  const { enqueueSnackbar } = useSnackbar();
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    totalItems: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const [ordersRes, itemsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/orders/admin/all`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_BASE_URL}/api/food-items`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      let ordersList = [];
      let totalRev = 0;
      let pendingCount = 0;

      if (ordersRes.ok) {
        const orderData = await ordersRes.json();
        ordersList = orderData.orders || [];
        totalRev = ordersList.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
        pendingCount = ordersList.filter((o) => o.status === "pending").length;
      }

      let itemsCount = 0;
      if (itemsRes.ok) {
        const itemData = await itemsRes.json();
        itemsCount = Array.isArray(itemData) ? itemData.length : 0;
      }

      setStats({
        totalOrders: ordersList.length,
        totalRevenue: totalRev,
        pendingOrders: pendingCount,
        totalItems: itemsCount,
      });

      setRecentOrders(ordersList.slice(0, 5));
    } catch (err) {
      console.error("Dashboard data load error:", err);
      enqueueSnackbar("Error loading live dashboard metrics", { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      pending: "bg-amber-50 text-amber-700 border-amber-200",
      preparing: "bg-blue-50 text-blue-700 border-blue-200",
      ready: "bg-emerald-50 text-emerald-700 border-emerald-200",
      collected: "bg-slate-100 text-slate-700 border-slate-200",
      cancelled: "bg-rose-50 text-rose-700 border-rose-200",
    };
    return map[status] || "bg-slate-50 text-slate-600 border-slate-200";
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar role="admin" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold mb-2">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
              Admin Control Center
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Canteen Operations Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Live order volume, parcel revenue, daily meal presets and inventory
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchDashboardData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-2xs transition-all active:scale-95 cursor-pointer"
            >
              <svg
                className={`w-3.5 h-3.5 text-slate-500 ${loading ? "animate-spin" : ""}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                />
              </svg>
              <span>{loading ? "Updating..." : "Refresh"}</span>
            </button>
          </div>
        </div>

        {/* Live Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
          {/* Total Orders */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Total Orders
              </span>
              <span className="text-3xl font-black text-slate-900">
                {stats.totalOrders}
              </span>
              <span className="text-[11px] text-slate-500 block mt-1">
                All-time campus orders
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center text-xl shadow-xs">
              📦
            </div>
          </div>

          {/* Revenue */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Gross Revenue
              </span>
              <span className="text-2xl sm:text-3xl font-black text-slate-900">
                Rs. {stats.totalRevenue.toLocaleString("en-LK", { maximumFractionDigits: 0 })}
              </span>
              <span className="text-[11px] text-emerald-600 font-semibold block mt-1">
                LKR recorded volume
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center text-xl shadow-xs">
              💰
            </div>
          </div>

          {/* Pending Orders */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Awaiting Pickup
              </span>
              <span className="text-3xl font-black text-amber-600">
                {stats.pendingOrders}
              </span>
              <span className="text-[11px] text-amber-700 font-medium block mt-1">
                Pending counter collection
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center text-xl shadow-xs">
              ⏳
            </div>
          </div>

          {/* Menu Items */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Registered Foods
              </span>
              <span className="text-3xl font-black text-slate-900">
                {stats.totalItems}
              </span>
              <span className="text-[11px] text-slate-500 block mt-1">
                In system catalog
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-purple-50 border border-purple-100 text-purple-600 flex items-center justify-center text-xl shadow-xs">
              🍛
            </div>
          </div>
        </div>

        {/* Quick Admin Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Link
            to="/admin/menu-management"
            className="group bg-gradient-to-br from-indigo-700 to-indigo-900 rounded-3xl p-8 text-white shadow-lg hover:shadow-xl transition-all duration-300 relative overflow-hidden flex flex-col justify-between"
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
            <div>
              <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-2xl mb-4 border border-white/15">
                🍱
              </div>
              <h2 className="text-2xl font-bold tracking-tight">
                Menu & Daily Meal Management
              </h2>
              <p className="text-xs sm:text-sm text-indigo-200 mt-2 max-w-md leading-relaxed">
                Add new food items with prices, manage availability toggles, and configure Breakfast, Lunch, and Dinner daily meal sets.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-2 text-xs font-bold text-amber-300 group-hover:translate-x-1 transition-transform">
              <span>Open Menu Editor</span>
              <span>→</span>
            </div>
          </Link>

          <Link
            to="/admin/orders"
            className="group bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 rounded-3xl p-8 text-white shadow-lg hover:shadow-xl transition-all duration-300 relative overflow-hidden flex flex-col justify-between"
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none"></div>
            <div>
              <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-2xl mb-4 border border-white/15">
                📋
              </div>
              <h2 className="text-2xl font-bold tracking-tight">
                Live Orders Feed & Token Manager
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-md leading-relaxed">
                Search parcel tokens, filter by time-slots or meal sessions, and update order statuses (Preparing, Ready, Collected).
              </p>
            </div>
            <div className="mt-6 flex items-center gap-2 text-xs font-bold text-emerald-400 group-hover:translate-x-1 transition-transform">
              <span>View All Orders ({stats.totalOrders})</span>
              <span>→</span>
            </div>
          </Link>
        </div>

        {/* Recent Orders Preview */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Recent Campus Orders
              </h2>
              <p className="text-xs text-slate-500">
                Latest student parcels ordered through the system
              </p>
            </div>
            <Link
              to="/admin/orders"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700"
            >
              See all orders →
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="text-center py-8 text-xs text-slate-400">
              No orders placed yet today.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100">
                <thead>
                  <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="text-left py-3 px-3">Token</th>
                    <th className="text-left py-3 px-3">Student</th>
                    <th className="text-left py-3 px-3">Slot</th>
                    <th className="text-left py-3 px-3">Item(s)</th>
                    <th className="text-right py-3 px-3">Amount</th>
                    <th className="text-center py-3 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-xs">
                  {recentOrders.map((ord) => (
                    <tr key={ord._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-3">
                        <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                          {ord.token}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-900 block">
                          {ord.userId?.name || "Student"}
                        </span>
                        <span className="font-mono text-[10px] text-slate-400">
                          {ord.userIndexNo}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-700">
                        {ord.timeSlot}
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        {ord.items?.map((it) => `${it.name} (×${it.quantity})`).join(", ")}
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-slate-900">
                        Rs. {Number(ord.totalAmount).toFixed(2)}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border capitalize ${getStatusBadge(
                            ord.status
                          )}`}
                        >
                          {ord.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;

