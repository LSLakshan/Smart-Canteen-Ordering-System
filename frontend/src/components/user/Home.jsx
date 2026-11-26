import { useNavigate } from "react-router-dom";
import { getCurrentUser } from "../../utils/auth";
import Navbar from "../common/Navbar";

const Home = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const mealCards = [
    {
      id: "breakfast",
      path: "/breakfast",
      title: "Breakfast Menu",
      time: "6:30 AM – 7:30 AM",
      emoji: "🍳",
      tag: "Morning Fresh",
      desc: "Fresh hoppers, rotti, sandwiches, string hoppers & energy tea.",
      gradient: "from-amber-500/10 via-amber-500/5 to-transparent",
      badgeColor: "bg-amber-100 text-amber-800 border-amber-200",
      btnColor: "bg-amber-600 hover:bg-amber-700 text-white shadow-amber-500/20",
      accentBorder: "group-hover:border-amber-400",
    },
    {
      id: "lunch",
      path: "/lunch",
      title: "Lunch Menu",
      time: "11:30 AM – 1:00 PM",
      emoji: "🍛",
      tag: "Campus Favorite",
      desc: "Traditional rice & curry parcels, fried rice, chicken, fish & dhal.",
      gradient: "from-emerald-500/10 via-emerald-500/5 to-transparent",
      badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
      btnColor: "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/20",
      accentBorder: "group-hover:border-emerald-400",
    },
    {
      id: "dinner",
      path: "/dinner",
      title: "Dinner Menu",
      time: "6:30 PM – 7:45 PM",
      emoji: "🍽️",
      tag: "Evening Special",
      desc: "Hot kottu, noodles, rotti parcels & dinner short-eats after lectures.",
      gradient: "from-indigo-500/10 via-indigo-500/5 to-transparent",
      badgeColor: "bg-indigo-100 text-indigo-800 border-indigo-200",
      btnColor: "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/20",
      accentBorder: "group-hover:border-indigo-400",
    },
  ];

  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar role="user" />

      {/* Hero Welcome Banner */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="relative rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 p-8 sm:p-12 text-white shadow-xl overflow-hidden mb-12">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-amber-500/20 blur-3xl pointer-events-none"></div>
          <div className="absolute bottom-0 left-1/3 -mb-16 w-60 h-60 rounded-full bg-indigo-500/30 blur-3xl pointer-events-none"></div>

          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-xs font-medium text-amber-300 mb-4">
              <span>📅 {currentDate}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Kitchen Active
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              Ayubowan, {user?.name ? user.name.split(" ")[0] : "Student"}! 👋
            </h1>
            <p className="mt-3 text-sm sm:text-base text-indigo-200 leading-relaxed">
              Select your meal schedule below, customize parcel quantity, and receive an instant digital pickup token. No lines, no delays.
            </p>

            <div className="mt-6 flex flex-wrap gap-4 text-xs font-medium text-slate-300">
              <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2">
                <span className="text-base">⚡</span> Instant #Parcel Token
              </div>
              <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2">
                <span className="text-base">🕒</span> Exact Time-Slot Pickups
              </div>
              <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2">
                <span className="text-base">🍱</span> Fresh Daily Pre-Orders
              </div>
            </div>
          </div>
        </div>

        {/* Section Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Select Your Meal Session
            </h2>
            <p className="text-sm text-slate-500">
              Choose an active meal session to view today's available menu items
            </p>
          </div>
          <div className="text-xs font-semibold text-slate-500 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-2xs self-start sm:self-auto">
            Index: <span className="text-indigo-600 font-mono">{user?.indexNo || "TGxxxx"}</span>
          </div>
        </div>

        {/* Meal Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {mealCards.map((meal) => (
            <div
              key={meal.id}
              onClick={() => navigate(meal.path)}
              className={`group relative bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col justify-between overflow-hidden ${meal.accentBorder}`}
            >
              <div
                className={`absolute inset-0 bg-gradient-to-b ${meal.gradient} opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none`}
              ></div>

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-3xl shadow-xs group-hover:scale-110 transition-transform">
                    {meal.emoji}
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${meal.badgeColor}`}
                  >
                    {meal.tag}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                  {meal.title}
                </h3>

                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mt-1 mb-3">
                  <svg
                    className="w-4 h-4 text-slate-400"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span>{meal.time}</span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {meal.desc}
                </p>
              </div>

              <div className="relative z-10 mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-indigo-600 group-hover:underline">
                  View Daily Items →
                </span>
                <button
                  className={`px-4 py-2 rounded-xl text-xs font-semibold shadow-xs transition-all active:scale-95 cursor-pointer ${meal.btnColor}`}
                >
                  Order Now
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* How It Works Steps */}
        <div className="mt-16 bg-white rounded-3xl p-8 border border-slate-200/80 shadow-xs">
          <h3 className="text-lg font-bold text-slate-900 mb-6 text-center sm:text-left">
            How Express Ordering Works
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-sm shrink-0">
                1
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Choose Meal & Parcels</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Select your desired food item from today's menu and quantity of parcel packs.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center font-bold text-sm shrink-0">
                2
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Pick Exact Time Slot</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Select the convenient pickup time slot that matches your lecture interval.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-sm shrink-0">
                3
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Show #Token at Counter</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Flash your digital token at the express pickup line and take your hot parcel immediately.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 mt-12 text-center text-xs text-slate-400">
        Smart Canteen Express System &copy; {new Date().getFullYear()} — Powered by University Dining Service
      </footer>
    </div>
  );
};

export default Home;

