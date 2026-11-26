import MealOrderingView from "./MealOrderingView";

const Lunch = () => {
  return (
    <MealOrderingView
      mealType="lunch"
      title="Lunch Menu"
      emoji="🍛"
      subtitle="Fresh rice & curry parcels, fried rice & specials (11:30 AM – 1:00 PM)"
      themeColor="emerald"
      timeSlots={[
        "11:30 AM",
        "11:45 AM",
        "12:00 NOON",
        "12:15 PM",
        "12:30 PM",
        "12:45 PM",
        "1:00 PM",
      ]}
    />
  );
};

export default Lunch;

