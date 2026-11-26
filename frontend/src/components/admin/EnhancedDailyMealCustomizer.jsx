import { useState, useEffect } from "react";
import { useSnackbar } from "notistack";
import { API_BASE_URL } from "../../config";

const EnhancedDailyMealCustomizer = ({
  mealType,
  mealTitle,
  mealIcon,
  currentMealData = [],
  onClose,
  onSave,
}) => {
  const { enqueueSnackbar } = useSnackbar();
  const [foodItems, setFoodItems] = useState([]);
  const [selectedFoodItems, setSelectedFoodItems] = useState(
    Array.isArray(currentMealData) ? currentMealData : []
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    setSelectedFoodItems(Array.isArray(currentMealData) ? currentMealData : []);
  }, [currentMealData]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/food-items?available=true`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setFoodItems(Array.isArray(data) ? data : []);
      } else {
        enqueueSnackbar("Failed to load active food items", { variant: "error" });
      }
    } catch (err) {
      console.error("Error loading items:", err);
      enqueueSnackbar("Error connecting to server", { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (itemId) => {
    setSelectedFoodItems((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  const handleSelectAll = () => {
    if (selectedFoodItems.length === foodItems.length) {
      setSelectedFoodItems([]);
    } else {
      setSelectedFoodItems(foodItems.map((item) => item._id));
    }
  };

  const handleSaveMeal = async () => {
    setSaving(true);
    try {
      await onSave({ [mealType]: selectedFoodItems });
    } catch (err) {
      console.error("Save error:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{mealIcon}</span>
            <div>
              <h3 className="text-lg font-bold">Configure {mealTitle} Menu</h3>
              <p className="text-xs text-slate-400">
                Choose food items available for today's {mealType}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-2xl font-bold cursor-pointer"
          >
            ×
          </button>
        </div>

        {/* Selection bar */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-600">
          <span>
            {selectedFoodItems.length} of {foodItems.length} items chosen
          </span>
          <button
            onClick={handleSelectAll}
            className="text-indigo-600 hover:text-indigo-800 cursor-pointer"
          >
            {selectedFoodItems.length === foodItems.length ? "Deselect All" : "Select All"}
          </button>
        </div>

        {/* Food Items List */}
        <div className="p-6 overflow-y-auto flex-1 space-y-2">
          {loading ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              Loading available items...
            </div>
          ) : foodItems.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              No available food items found in catalog. Create items first in Menu Items tab.
            </div>
          ) : (
            foodItems.map((item) => {
              const isSelected = selectedFoodItems.includes(item._id);
              return (
                <div
                  key={item._id}
                  onClick={() => handleToggle(item._id)}
                  className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? "border-indigo-600 bg-indigo-50/60 text-indigo-950 ring-1 ring-indigo-600"
                      : "border-slate-200 bg-white text-slate-800 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggle(item._id)}
                      className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                    />
                    <div>
                      <span className="font-bold text-sm block">{item.name}</span>
                      <span className="text-xs text-slate-500">
                        Price: Rs. {Number(item.price).toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isSelected
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {isSelected ? "Included" : "Excluded"}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveMeal}
            className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 transition-all cursor-pointer disabled:opacity-60 flex items-center gap-2"
          >
            {saving ? "Saving..." : `Save ${mealTitle} Set`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EnhancedDailyMealCustomizer;

