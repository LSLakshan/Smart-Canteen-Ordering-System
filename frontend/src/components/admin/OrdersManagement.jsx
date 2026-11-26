import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useSnackbar } from "notistack";
import { API_BASE_URL } from "../../config";
import Navbar from "../common/Navbar";

const OrdersManagement = () => {
  const { enqueueSnackbar } = useSnackbar();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [timeSlotFilter, setTimeSlotFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const timeSlots = {
    breakfast: ["6:30 AM", "6:45 AM", "7:00 AM", "7:15 AM", "7:30 AM"],
    lunch: [
      "11:30 AM",
      "11:45 AM",
      "12:00 NOON",
      "12:15 PM",
      "12:30 PM",
      "12:45 PM",
      "1:00 PM",
    ],
    dinner: ["6:30 PM", "6:45 PM", "7:00 PM", "7:15 PM", "7:45 PM"],
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    filterOrders();
  }, [orders, activeTab, statusFilter, searchTerm, timeSlotFilter, dateFilter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/api/orders/admin/all?limit=200`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setOrders(data.orders || []);
      } else {
        enqueueSnackbar("Failed to fetch orders from server", { variant: "error" });
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
      enqueueSnackbar("Error loading orders", { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  const filterOrders = () => {
    let filtered = [...orders];

    if (activeTab !== "all") {
      filtered = filtered.filter((order) =>
        order.items?.some((item) => item.mealType === activeTab)
      );
    }

    if (statusFilter) {
      filtered = filtered.filter((order) => order.status === statusFilter);
    }

    if (timeSlotFilter) {
      filtered = filtered.filter((order) => order.timeSlot === timeSlotFilter);
    }

    if (dateFilter) {
      const filterDateStr = new Date(dateFilter).toDateString();
      filtered = filtered.filter((order) => {
        const orderDateStr = new Date(order.orderDate).toDateString();
        return orderDateStr === filterDateStr;
      });
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (order) =>
          order.token?.toLowerCase().includes(term) ||
          order.userIndexNo?.toLowerCase().includes(term) ||
          order.userId?.name?.toLowerCase().includes(term)
      );
    }

    setFilteredOrders(filtered);
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        enqueueSnackbar(`Order updated to '${newStatus}'`, { variant: "success" });
        setOrders((prev) =>
          prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o))
        );
      } else {
        enqueueSnackbar("Failed to update status", { variant: "error" });
      }
    } catch (error) {
      console.error("Error updating status:", error);
      enqueueSnackbar("Network error updating status", { variant: "error" });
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

  const clearFilters = () => {
    setActiveTab("all");
    setStatusFilter("");
    setTimeSlotFilter("");
    setDateFilter("");
    setSearchTerm("");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar role="admin" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Breadcrumb */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Link
                to="/admin"
                className="text-xs font-bold text-slate-500 hover:text-indigo-600 flex items-center gap-1"
              >
                ← Dashboard
              </Link>
              <span className="text-slate-300">•</span>
              <span className="text-xs font-semibold text-indigo-600">
                Orders Feed
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Parcel Orders & Token Lookup
            </h1>
          </div>

          <button
            onClick={fetchOrders}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-2xs transition-all active:scale-95 cursor-pointer self-start sm:self-auto"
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
            <span>{loading ? "Refreshing..." : "Refresh Feed"}</span>
          </button>
        </div>

        {/* Filter Controls Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs mb-8">
          <div className="mb-5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Filter by Meal Session
            </label>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "all", label: "All Sessions" },
                { id: "breakfast", label: "Breakfast 🍳" },
                { id: "lunch", label: "Lunch 🍛" },
                { id: "dinner", label: "Dinner 🍽️" },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === t.id
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Search Token / Student
              </label>
              <input
                type="text"
                placeholder="#Token, TG1013, Name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Order Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent transition-all cursor-pointer"
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="preparing">Preparing</option>
                <option value="ready">Ready for Pickup</option>
                <option value="collected">Collected</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Time Slot
              </label>
              <select
                value={timeSlotFilter}
                onChange={(e) => setTimeSlotFilter(e.target.value)}
                className="w-full px-3.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent transition-all cursor-pointer"
              >
                <option value="">All Time Slots</option>
                <optgroup label="Breakfast Slots">
                  {timeSlots.breakfast.map((s) => (
                    <option key={`bf-${s}`} value={s}>
                      {s}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Lunch Slots">
                  {timeSlots.lunch.map((s) => (
                    <option key={`ln-${s}`} value={s}>
                      {s}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Dinner Slots">
                  {timeSlots.dinner.map((s) => (
                    <option key={`dn-${s}`} value={s}>
                      {s}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Order Date
              </label>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full px-3.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent transition-all cursor-pointer"
              />
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">
              Showing <strong>{filteredOrders.length}</strong> matching orders
            </span>
            <button
              onClick={clearFilters}
              className="text-xs font-semibold text-rose-600 hover:text-rose-800 transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          {filteredOrders.length === 0 ? (
            <div className="p-16 text-center text-slate-400">
              <div className="text-4xl mb-2">🔍</div>
              <p className="text-sm font-semibold text-slate-600">
                No orders match your filter criteria
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Try clearing or adjusting your search keyword and filter dropdowns.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50/75">
                  <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 px-4 text-left">Parcel Token</th>
                    <th className="py-3.5 px-4 text-left">Customer</th>
                    <th className="py-3.5 px-4 text-left">Slot</th>
                    <th className="py-3.5 px-4 text-left">Items Ordered</th>
                    <th className="py-3.5 px-4 text-right">Total</th>
                    <th className="py-3.5 px-4 text-center">Status</th>
                    <th className="py-3.5 px-4 text-right">Update Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredOrders.map((ord) => (
                    <tr key={ord._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="font-mono font-black text-sm text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100 shadow-2xs">
                          {ord.token}
                        </span>
                      </td>

                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="font-bold text-slate-900 block">
                          {ord.userId?.name || "Student"}
                        </span>
                        <span className="font-mono text-[10px] text-slate-400">
                          {ord.userIndexNo}
                        </span>
                      </td>

                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg text-xs">
                          {ord.timeSlot}
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        <div className="space-y-1">
                          {ord.items?.map((item, idx) => (
                            <div key={idx} className="flex items-center gap-1.5 text-xs text-slate-800">
                              <span className="font-semibold">{item.name}</span>
                              <span className="text-slate-400">×{item.quantity}</span>
                              <span className="text-[10px] text-indigo-600 capitalize bg-indigo-50/50 px-1.5 py-0.2 rounded">
                                {item.mealType}
                              </span>
                            </div>
                          ))}
                        </div>
                      </td>

                      <td className="py-4 px-4 text-right whitespace-nowrap font-black text-slate-900">
                        Rs. {Number(ord.totalAmount).toFixed(2)}
                      </td>

                      <td className="py-4 px-4 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold border capitalize ${getStatusBadge(
                            ord.status
                          )}`}
                        >
                          {ord.status}
                        </span>
                      </td>

                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        <select
                          value={ord.status}
                          onChange={(e) => updateOrderStatus(ord._id, e.target.value)}
                          className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-600 cursor-pointer shadow-2xs"
                        >
                          <option value="pending">Pending</option>
                          <option value="preparing">Preparing</option>
                          <option value="ready">Ready</option>
                          <option value="collected">Collected</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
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

export default OrdersManagement;

