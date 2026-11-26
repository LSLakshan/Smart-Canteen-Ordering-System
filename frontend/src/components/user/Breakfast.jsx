import MealOrderingView from "./MealOrderingView";

const Breakfast = () => {
  return (
    <MealOrderingView
      mealType="breakfast"
      title="Breakfast Menu"
      emoji="🍳"
      subtitle="Morning fresh hoppers, rotti & parcels (6:30 AM – 7:30 AM)"
      themeColor="amber"
      timeSlots={["6:30 AM", "6:45 AM", "7:00 AM", "7:15 AM", "7:30 AM"]}
    />
  );
};

export default Breakfast;

