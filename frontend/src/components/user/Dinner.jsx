import MealOrderingView from "./MealOrderingView";

const Dinner = () => {
  return (
    <MealOrderingView
      mealType="dinner"
      title="Dinner Menu"
      emoji="🍽️"
      subtitle="Evening kottu, noodles & hot parcels (6:30 PM – 7:45 PM)"
      themeColor="purple"
      timeSlots={["6:30 PM", "6:45 PM", "7:00 PM", "7:15 PM", "7:45 PM"]}
    />
  );
};

export default Dinner;

