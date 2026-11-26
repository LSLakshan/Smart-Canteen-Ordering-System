import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSnackbar } from "notistack";
import { API_BASE_URL } from "../../config";
import { getCurrentUser } from "../../utils/auth";
import Navbar from "../common/Navbar";

const MealOrderingView = ({
  mealType = "breakfast",
  title = "Breakfast Menu",
  emoji = "🍳",
  subtitle = "Order your parcel & select pickup time",
  timeSlots = [],
  themeColor = "amber",
}) => {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const user = getCurrentUser();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal states
  const [selectedItem, setSelectedItem] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState("");
  const [modalStep, setModalStep] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatedOrder, setGeneratedOrder] = useState(null);

  // Recent orders list in session
  const [sessionOrders, setSessionOrders] = useState([]);

  // Theme-specific styles
  const themeStyles = {
    amber: {
      bg: "bg-amber-500",
      bgLight: "bg-amber-50",
      border: "border-amber-200",
      text: "text-amber-800",
      accent: "text-amber-600",
      button: "bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/20",
      ring: "focus:ring-amber-500",
      radioChecked: "border-amber-600 bg-amber-50/60 text-amber-900",
    },
    emerald: {
      bg: "bg-emerald-500",
      bgLight: "bg-emerald-50",
      border: "border-emerald-200",
      text: "text-emerald-800",
      accent: "text-emerald-600",
      button: "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20",
      ring: "focus:ring-emerald-500",
      radioChecked: "border-emerald-600 bg-emerald-50/60 text-emerald-900",
    },
    purple: {
      bg: "bg-purple-500",
      bgLight: "bg-purple-50",
      border: "border-purple-200",
      text: "text-purple-800",
      accent: "text-purple-600",
      button: "bg-purple-600 hover:bg-purple-700 text-white shadow-purple-600/20",
      ring: "focus:ring-purple-500",
      radioChecked: "border-purple-600 bg-purple-50/60 text-purple-900",
    },
  }[themeColor] || {
    bg: "bg-indigo-500",
    bgLight: "bg-indigo-50",
    border: "border-indigo-200",
    text: "text-indigo-800",
    accent: "text-indigo-600",
    button: "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20",
    ring: "focus:ring-indigo-500",
    radioChecked: "border-indigo-600 bg-indigo-50/60 text-indigo-900",
  };

  useEffect(() => {
    fetchMealItems();
  }, [mealType]);

  const fetchMealItems = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE_URL}/api/daily-meals`);
      const data = await response.json();

      if (response.ok && data[mealType]) {
        setItems(data[mealType]);
      } else {
        setItems([]);
      }
    } catch (err) {
      console.error(`Failed to fetch ${mealType} items:`, err);
      setError("Cannot load menu right now. Please check server.");
    } finally {
      setLoading(false);
    }
  };

  const handleStartOrder = (item) => {
    setSelectedItem(item);
    setQuantity(1);
    setSelectedTimeSlot(timeSlots[0] || "");
    setModalStep("quantity");
  };

  const handleProceedToTimeSlot = () => {
    if (quantity < 1) {
      enqueueSnackbar("Please select at least 1 parcel", { variant: "warning" });
      return;
    }
    setModalStep("timeslot");
  };

  const handleConfirmAndGenerateToken = async () => {
    if (!selectedTimeSlot) {
      enqueueSnackbar("Please choose a pickup time slot", { variant: "warning" });
      return;
    }

    setIsSubmitting(true);
    const token = "#" + Math.floor(Math.random() * 90000 + 10000).toString();

    try {
      const orderPayload = {
        items: [
          {
            foodItemId: selectedItem._id,
            name: selectedItem.name,
            price: selectedItem.price,
            quantity: quantity,
            mealType: mealType,
          },
        ],
        timeSlot: selectedTimeSlot,
        totalAmount: selectedItem.price * quantity,
        token: token,
        notes: `${mealType.toUpperCase()} order - ${selectedItem.name}`,
      };

      const response = await fetch(`${API_BASE_URL}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(orderPayload),
      });

      const resData = await response.json();

      if (response.ok) {
        enqueueSnackbar("Order confirmed! Your parcel token is ready.", {
          variant: "success",
        });

        const newOrder = {
          token: token,
          item: selectedItem.name,
          quantity: quantity,
          price: selectedItem.price,
          total: selectedItem.price * quantity,
          timeSlot: selectedTimeSlot,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };

        setGeneratedOrder(newOrder);
        setSessionOrders((prev) => [newOrder, ...prev]);
        setModalStep("token");
      } else {
        enqueueSnackbar(resData.message || "Failed to place order. Try again.", {
          variant: "error",
        });
      }
    } catch (err) {
      console.error("Order submit error:", err);
      enqueueSnackbar("Network error placing order. Check backend connection.", {
        variant: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseModal = () => {
    setModalStep(null);
    setSelectedItem(null);
    setQuantity(1);
    setSelectedTimeSlot("");
    setGeneratedOrder(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar role="user" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Navigation Breadcrumb & Back */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/home")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-2xs transition-all active:scale-95 cursor-pointer"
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
                  d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
                />
              </svg>
              Back to Meals
            </button>
            <div className="flex items-center gap-2">
              <span className="text-2xl">{emoji}</span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 bg-white px-3.5 py-1.5 rounded-xl border border-slate-200 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>{subtitle}</span>
          </div>
        </div>

        {/* Content Area */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-sm font-medium text-slate-500">
              Loading today's fresh {mealType} items...
            </p>
          </div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 p-6 rounded-2xl text-center">
            <p className="font-semibold text-sm">{error}</p>
            <button
              onClick={fetchMealItems}
              className="mt-3 px-4 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors"
            >
              Retry
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-16 px-4 bg-white rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="text-5xl mb-3">🍲</div>
            <h3 className="text-lg font-bold text-slate-900">
              No items listed for {mealType} today
            </h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto mt-1">
              The canteen management has not set the active daily menu for this meal yet. Please check back shortly.
            </p>
            <button
              onClick={() => navigate("/home")}
              className="mt-6 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-all"
            >
              Return to Home
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Food Items Grid */}
            <div className="lg:col-span-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                {items.map((item) => (
                  <div
                    key={item._id}
                    className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <h3 className="font-bold text-slate-900 text-base group-hover:text-indigo-600 transition-colors">
                          {item.name}
                        </h3>
                        {item.available ? (
                          <span className="shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Available
                          </span>
                        ) : (
                          <span className="shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            Sold Out
                          </span>
                        )}
                      </div>

                      <div className="flex items-baseline gap-1 mt-2">
                        <span className="text-xs font-medium text-slate-400">LKR</span>
                        <span className="text-2xl font-black text-slate-900">
                          {Number(item.price).toLocaleString("en-LK", {
                            minimumFractionDigits: 2,
                          })}
                        </span>
                        <span className="text-xs text-slate-400 font-medium ml-1">/ parcel</span>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100">
                      {item.available ? (
                        <button
                          onClick={() => handleStartOrder(item)}
                          className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all shadow-xs active:scale-98 cursor-pointer flex items-center justify-center gap-2 ${themeStyles.button}`}
                        >
                          <span>Order Parcel</span>
                          <span>→</span>
                        </button>
                      ) : (
                        <button
                          disabled
                          className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-slate-100 text-slate-400 cursor-not-allowed"
                        >
                          Currently Unavailable
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sidebar: Active Tokens & Pickups */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
                <div className="flex items-center gap-2.5 mb-3 text-slate-900">
                  <span className="text-lg">ℹ️</span>
                  <h4 className="font-bold text-sm">Pickup Instructions</h4>
                </div>
                <ul className="text-xs text-slate-600 space-y-2 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-600 font-bold">•</span>
                    <span>Order parcel packs individually or for roommates.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-600 font-bold">•</span>
                    <span>Every confirmed order produces a unique 5-digit <strong>#Token</strong>.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-600 font-bold">•</span>
                    <span>Display token on phone at the express counter to pick up immediately.</span>
                  </li>
                </ul>
              </div>

              {sessionOrders.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-bold text-sm text-slate-900">
                      Recent Parcel Tokens
                    </h4>
                    <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      {sessionOrders.length} Ready
                    </span>
                  </div>

                  <div className="space-y-3">
                    {sessionOrders.map((ord, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-black text-sm text-indigo-700 bg-white px-2 py-0.5 rounded border border-indigo-100 shadow-2xs">
                              {ord.token}
                            </span>
                            <span className="text-xs font-semibold text-slate-800">
                              {ord.item}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-2">
                            <span>Qty: {ord.quantity}</span>
                            <span>•</span>
                            <span className="text-emerald-700 font-medium">Slot: {ord.timeSlot}</span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-xs font-bold text-slate-900 block">
                            Rs. {ord.total.toFixed(2)}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {ord.time}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Step 1: Quantity Selection Modal */}
      {modalStep === "quantity" && selectedItem && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Step 1 of 2 — Quantity
              </span>
              <button
                onClick={handleCloseModal}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 mb-6">
              <h3 className="font-bold text-lg text-slate-900">{selectedItem.name}</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Unit Price: Rs. {Number(selectedItem.price).toFixed(2)} per parcel
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 text-center">
                Select Number of Parcels
              </label>

              <div className="flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-12 h-12 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-2xl font-bold flex items-center justify-center transition-colors active:scale-95 cursor-pointer"
                >
                  −
                </button>
                <div className="w-20 text-center">
                  <span className="text-3xl font-black text-slate-900">{quantity}</span>
                  <span className="block text-[11px] text-slate-400 font-medium">packs</span>
                </div>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-12 h-12 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-2xl font-bold flex items-center justify-center transition-colors active:scale-95 cursor-pointer"
                >
                  +
                </button>
              </div>

              <div className="flex items-center justify-center gap-2 mt-4">
                {[1, 2, 3, 5].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setQuantity(val)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      quantity === val
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {val} {val === 1 ? "pack" : "packs"}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-indigo-50/60 border border-indigo-100 rounded-2xl p-4 mb-6 flex items-center justify-between">
              <span className="text-xs font-semibold text-indigo-900">Calculated Total</span>
              <span className="text-xl font-black text-indigo-700">
                Rs. {(selectedItem.price * quantity).toFixed(2)}
              </span>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleCloseModal}
                className="flex-1 py-3 px-4 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleProceedToTimeSlot}
                className="flex-1 py-3 px-4 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
              >
                Next: Select Time Slot →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Time Slot Selection Modal */}
      {modalStep === "timeslot" && selectedItem && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Step 2 of 2 — Pickup Time Slot
              </span>
              <button
                onClick={handleCloseModal}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="mb-4">
              <h3 className="font-bold text-base text-slate-900">
                When will you collect your parcel?
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {selectedItem.name} × {quantity} parcels • Total: Rs.{" "}
                {(selectedItem.price * quantity).toFixed(2)}
              </p>
            </div>

            <div className="space-y-2 mb-6 max-h-56 overflow-y-auto pr-1">
              {timeSlots.map((slot) => {
                const isSelected = selectedTimeSlot === slot;
                return (
                  <label
                    key={slot}
                    className={`flex items-center justify-between p-3.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                      isSelected
                        ? "border-indigo-600 bg-indigo-50/70 text-indigo-900 ring-1 ring-indigo-600"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="timeslot"
                        value={slot}
                        checked={isSelected}
                        onChange={(e) => setSelectedTimeSlot(e.target.value)}
                        className="text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                      />
                      <span>{slot}</span>
                    </div>
                    {isSelected && (
                      <span className="text-[10px] font-bold text-indigo-600 uppercase">
                        Selected
                      </span>
                    )}
                  </label>
                );
              })}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setModalStep("quantity")}
                className="py-3 px-4 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                ← Back
              </button>
              <button
                type="button"
                disabled={isSubmitting || !selectedTimeSlot}
                onClick={handleConfirmAndGenerateToken}
                className="flex-1 py-3 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-md shadow-emerald-600/20 transition-all disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting ? "Generating Token..." : "Confirm & Generate Token"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Digital Parcel Ticket Modal */}
      {modalStep === "token" && generatedOrder && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 text-center animate-in fade-in zoom-in-95 duration-200">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl mx-auto mb-3 shadow-inner">
              ✓
            </div>

            <h3 className="text-xl font-black text-slate-900">
              Parcel Order Confirmed!
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Please save or screenshot your digital token below
            </p>

            {/* Ticket Card */}
            <div className="mt-5 bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl p-6 text-left relative overflow-hidden shadow-lg border border-slate-800">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl"></div>

              <div className="flex justify-between items-start border-b border-white/10 pb-3 mb-4">
                <div>
                  <span className="text-[10px] uppercase font-bold text-indigo-300 block">
                    Campus Dining Pass
                  </span>
                  <span className="font-bold text-sm text-white">
                    {user?.name || "Student"}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block">Student Index</span>
                  <span className="font-mono font-bold text-xs text-amber-300">
                    {user?.indexNo || "TGxxxx"}
                  </span>
                </div>
              </div>

              {/* Glowing Token Box */}
              <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 text-center border border-white/15 my-3">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-300 block">
                  Digital Parcel Token Number
                </span>
                <span className="font-mono font-black text-3xl sm:text-4xl text-amber-400 tracking-wider block mt-1 drop-shadow-md">
                  {generatedOrder.token}
                </span>
              </div>

              {/* Ticket Details */}
              <div className="grid grid-cols-2 gap-2 text-xs pt-2 text-slate-300">
                <div>
                  <span className="text-[10px] text-slate-400 block">Item & Qty</span>
                  <span className="font-semibold text-white">
                    {generatedOrder.item} (×{generatedOrder.quantity})
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block">Time Slot</span>
                  <span className="font-semibold text-emerald-400">
                    {generatedOrder.timeSlot}
                  </span>
                </div>
                <div className="mt-2">
                  <span className="text-[10px] text-slate-400 block">Total Due</span>
                  <span className="font-bold text-white">
                    Rs. {generatedOrder.total.toFixed(2)}
                  </span>
                </div>
                <div className="mt-2 text-right">
                  <span className="text-[10px] text-slate-400 block">Session</span>
                  <span className="font-medium capitalize text-indigo-300">
                    {mealType}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 mt-4">
              Show this token to the counter operator at {generatedOrder.timeSlot} to collect your parcel.
            </p>

            <button
              type="button"
              onClick={handleCloseModal}
              className="w-full mt-5 py-3 px-4 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-all shadow-md shadow-indigo-600/20 cursor-pointer"
            >
              Done / Order Another Item
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MealOrderingView;

