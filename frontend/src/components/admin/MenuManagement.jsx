import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useSnackbar } from "notistack";
import { isAuthenticated, isAdmin } from "../../utils/auth";
import { API_BASE_URL } from "../../config";
import Navbar from "../common/Navbar";
import EnhancedDailyMealCustomizer from "./EnhancedDailyMealCustomizer";

const MenuManagement = () => {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // New food item form
  const [newFood, setNewFood] = useState({ name: "", price: "" });
  const [addingFood, setAddingFood] = useState(false);

  // Daily meal settings
  const [dailyMeals, setDailyMeals] = useState({
    breakfast: [],
    lunch: [],
    dinner: [],
  });

  const [activeTab, setActiveTab] = useState("foodItems");
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [currentMealType, setCurrentMealType] = useState(null);

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      navigate("/login");
      return;
    }
    fetchFoodItems();
    fetchCurrentDailyMeals();
  }, [navigate]);

  const fetchFoodItems = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/api/food-items`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (res.ok) {
        const data = await res.json();
        setMenuItems(Array.isArray(data) ? data : []);
      } else {
        enqueueSnackbar("Failed to load food items", { variant: "error" });
      }
    } catch (err) {
      console.error(err);
      enqueueSnackbar("Error connecting to server", { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  const fetchCurrentDailyMeals = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/daily-meals`);
      if (res.ok) {
        const data = await res.json();
        setDailyMeals({
          breakfast: (data.breakfast || []).map((i) => i._id || i),
          lunch: (data.lunch || []).map((i) => i._id || i),
          dinner: (data.dinner || []).map((i) => i._id || i),
        });
      }
    } catch (err) {
      console.error("Failed to load daily meals:", err);
    }
  };

  const handleAddFood = async (e) => {
    e.preventDefault();
    if (!newFood.name.trim() || !newFood.price || parseFloat(newFood.price) <= 0) {
      enqueueSnackbar("Please enter a valid item name and price", { variant: "warning" });
      return;
    }

    setAddingFood(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/food-items`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          name: newFood.name.trim(),
          price: parseFloat(newFood.price),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMenuItems([data.foodItem, ...menuItems]);
        setNewFood({ name: "", price: "" });
        enqueueSnackbar(`${data.foodItem.name} added to catalog!`, { variant: "success" });
      } else {
        enqueueSnackbar(data.message || "Failed to create food item", { variant: "error" });
      }
    } catch (err) {
      console.error(err);
      enqueueSnackbar("Error adding food item", { variant: "error" });
    } finally {
      setAddingFood(false);
    }
  };

  const handleDeleteFood = async (id) => {
    if (!window.confirm("Are you sure you want to delete this food item?")) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/food-items/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      if (res.ok) {
        setMenuItems(menuItems.filter((i) => (i._id || i.id) !== id));
        enqueueSnackbar("Item removed from catalog", { variant: "info" });
      } else {
        const d = await res.json();
        enqueueSnackbar(d.message || "Cannot delete item", { variant: "error" });
      }
    } catch (err) {
      console.error(err);
      enqueueSnackbar("Network error deleting item", { variant: "error" });
    }
  };

  const handleToggleAvailability = async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/food-items/${id}/toggle-availability`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      if (res.ok) {
        const data = await res.json();
        setMenuItems(menuItems.map((i) => (i._id === id ? data.foodItem : i)));
        enqueueSnackbar(data.message, { variant: "info" });
      }
    } catch (err) {
      console.error(err);
      enqueueSnackbar("Error updating availability", { variant: "error" });
    }
  };

  const handleSaveMealCustomization = async (mealPayload) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/daily-meals`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          date: new Date().toISOString().split("T")[0],
          ...mealPayload,
        }),
      });

      if (res.ok) {
        setDailyMeals((prev) => ({ ...prev, ...mealPayload }));
        const mKey = Object.keys(mealPayload)[0];
        enqueueSnackbar(`${mKey.toUpperCase()} menu updated for students!`, {
          variant: "success",
        });
        setShowCustomizer(false);
        setCurrentMealType(null);
      } else {
        const d = await res.json();
        enqueueSnackbar(d.message || "Failed to update daily meal", { variant: "error" });
      }
    } catch (err) {
      console.error(err);
      enqueueSnackbar("Error saving meal set", { variant: "error" });
    }
  };

  const getFoodItem = (id) => menuItems.find((i) => i._id === id || i.id === id);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar role="admin" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Breadcrumb */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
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
                Menu Management
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Food Catalog & Daily Meals
            </h1>
          </div>

          {/* Tab Selector */}
          <div className="flex items-center gap-1 bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-2xs self-start sm:self-auto">
            <button
              onClick={() => setActiveTab("foodItems")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "foodItems"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              🍽️ Food Items Catalog ({menuItems.length})
            </button>
            <button
              onClick={() => setActiveTab("dailyMeals")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "dailyMeals"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              📅 Daily Meal Settings
            </button>
          </div>
        </div>

        {/* Tab 1: Food Items Catalog */}
        {activeTab === "foodItems" && (
          <div className="space-y-6">
            {/* Add New Food Item Box */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs">
              <h2 className="text-base font-bold text-slate-900 mb-1">
                Add New Food Item
              </h2>
              <p className="text-xs text-slate-500 mb-5">
                Register a new dish or parcel pack to your overall canteen catalog
              </p>

              <form
                onSubmit={handleAddFood}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4 items-end"
              >
                <div className="sm:col-span-6">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                    Food Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newFood.name}
                    onChange={(e) => setNewFood({ ...newFood, name: e.target.value })}
                    placeholder="e.g. Chicken Rice Parcel, Veggie Rotti, Milk Tea"
                    className="w-full px-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent transition-all"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                    Price (LKR)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={newFood.price}
                    onChange={(e) => setNewFood({ ...newFood, price: e.target.value })}
                    placeholder="250.00"
                    className="w-full px-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent transition-all"
                  />
                </div>

                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    disabled={addingFood}
                    className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 transition-all active:scale-98 disabled:opacity-60 cursor-pointer"
                  >
                    {addingFood ? "Adding..." : "+ Add to Catalog"}
                  </button>
                </div>
              </form>
            </div>

            {/* Food Items Table */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Existing Menu Catalog
                  </h2>
                  <p className="text-xs text-slate-500">
                    Toggle availability for instant customer menu updates
                  </p>
                </div>
                <button
                  onClick={fetchFoodItems}
                  disabled={loading}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Refresh
                </button>
              </div>

              {loading ? (
                <div className="p-12 text-center text-xs text-slate-400">
                  Loading food items...
                </div>
              ) : menuItems.length === 0 ? (
                <div className="p-12 text-center text-xs text-slate-400">
                  No items in catalog yet. Use the form above to add your first dish.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-100">
                    <thead className="bg-slate-50/75">
                      <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        <th className="py-3 px-6 text-left">Item Name</th>
                        <th className="py-3 px-6 text-right">Price (LKR)</th>
                        <th className="py-3 px-6 text-center">Status</th>
                        <th className="py-3 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {menuItems.map((item) => (
                        <tr key={item._id || item.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-4 px-6 font-semibold text-slate-900">
                            {item.name}
                          </td>
                          <td className="py-4 px-6 text-right font-bold text-slate-800">
                            Rs. {Number(item.price).toFixed(2)}
                          </td>
                          <td className="py-4 px-6 text-center">
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                item.available
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-rose-50 text-rose-700 border-rose-200"
                              }`}
                            >
                              {item.available ? "Available" : "Disabled"}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right space-x-2">
                            <button
                              onClick={() => handleToggleAvailability(item._id || item.id)}
                              className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                                item.available
                                  ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                                  : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                              }`}
                            >
                              {item.available ? "Mark Sold Out" : "Mark Available"}
                            </button>
                            <button
                              onClick={() => handleDeleteFood(item._id || item.id)}
                              className="px-3 py-1 rounded-lg text-xs font-semibold border border-rose-200 text-rose-700 hover:bg-rose-50 transition-all cursor-pointer"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Daily Meal Settings */}
        {activeTab === "dailyMeals" && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Today's Active Menu Sets
                </h2>
                <p className="text-xs text-slate-500">
                  Assign which items appear under Breakfast, Lunch, or Dinner
                </p>
              </div>
              <button
                onClick={fetchCurrentDailyMeals}
                className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Refresh Sets
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Breakfast Box */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">🍳</span>
                      <h3 className="font-bold text-slate-900 text-base">Breakfast Set</h3>
                    </div>
                    <span className="text-[11px] font-bold bg-amber-50 text-amber-800 px-2.5 py-0.5 rounded-full border border-amber-200">
                      {dailyMeals.breakfast?.length || 0} items
                    </span>
                  </div>

                  <div className="space-y-2 mb-6">
                    {dailyMeals.breakfast?.map((foodId) => {
                      const food = getFoodItem(foodId);
                      return food ? (
                        <div
                          key={foodId}
                          className="p-3 bg-amber-50/50 rounded-xl border border-amber-100 flex items-center justify-between text-xs"
                        >
                          <span className="font-semibold text-slate-800">{food.name}</span>
                          <span className="font-bold text-amber-700">
                            Rs. {Number(food.price).toFixed(2)}
                          </span>
                        </div>
                      ) : null;
                    })}
                    {(!dailyMeals.breakfast || dailyMeals.breakfast.length === 0) && (
                      <p className="text-xs text-slate-400 text-center py-6">
                        No breakfast items chosen. Click configure below.
                      </p>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setCurrentMealType("breakfast");
                    setShowCustomizer(true);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 shadow-xs transition-all cursor-pointer"
                >
                  Configure Breakfast Items
                </button>
              </div>

              {/* Lunch Box */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">🍛</span>
                      <h3 className="font-bold text-slate-900 text-base">Lunch Set</h3>
                    </div>
                    <span className="text-[11px] font-bold bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      {dailyMeals.lunch?.length || 0} items
                    </span>
                  </div>

                  <div className="space-y-2 mb-6">
                    {dailyMeals.lunch?.map((foodId) => {
                      const food = getFoodItem(foodId);
                      return food ? (
                        <div
                          key={foodId}
                          className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100 flex items-center justify-between text-xs"
                        >
                          <span className="font-semibold text-slate-800">{food.name}</span>
                          <span className="font-bold text-emerald-700">
                            Rs. {Number(food.price).toFixed(2)}
                          </span>
                        </div>
                      ) : null;
                    })}
                    {(!dailyMeals.lunch || dailyMeals.lunch.length === 0) && (
                      <p className="text-xs text-slate-400 text-center py-6">
                        No lunch items chosen. Click configure below.
                      </p>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setCurrentMealType("lunch");
                    setShowCustomizer(true);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-xs transition-all cursor-pointer"
                >
                  Configure Lunch Items
                </button>
              </div>

              {/* Dinner Box */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">🍽️</span>
                      <h3 className="font-bold text-slate-900 text-base">Dinner Set</h3>
                    </div>
                    <span className="text-[11px] font-bold bg-purple-50 text-purple-800 px-2.5 py-0.5 rounded-full border border-purple-200">
                      {dailyMeals.dinner?.length || 0} items
                    </span>
                  </div>

                  <div className="space-y-2 mb-6">
                    {dailyMeals.dinner?.map((foodId) => {
                      const food = getFoodItem(foodId);
                      return food ? (
                        <div
                          key={foodId}
                          className="p-3 bg-purple-50/50 rounded-xl border border-purple-100 flex items-center justify-between text-xs"
                        >
                          <span className="font-semibold text-slate-800">{food.name}</span>
                          <span className="font-bold text-purple-700">
                            Rs. {Number(food.price).toFixed(2)}
                          </span>
                        </div>
                      ) : null;
                    })}
                    {(!dailyMeals.dinner || dailyMeals.dinner.length === 0) && (
                      <p className="text-xs text-slate-400 text-center py-6">
                        No dinner items chosen. Click configure below.
                      </p>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setCurrentMealType("dinner");
                    setShowCustomizer(true);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 shadow-xs transition-all cursor-pointer"
                >
                  Configure Dinner Items
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Meal Customizer Modal */}
      {showCustomizer && currentMealType && (
        <EnhancedDailyMealCustomizer
          mealType={currentMealType}
          mealTitle={currentMealType.charAt(0).toUpperCase() + currentMealType.slice(1)}
          mealIcon={
            currentMealType === "breakfast" ? "🍳" : currentMealType === "lunch" ? "🍛" : "🍽️"
          }
          currentMealData={dailyMeals[currentMealType]}
          onClose={() => {
            setShowCustomizer(false);
            setCurrentMealType(null);
          }}
          onSave={handleSaveMealCustomization}
        />
      )}
    </div>
  );
};

export default MenuManagement;

