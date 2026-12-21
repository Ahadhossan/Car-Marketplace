import PartCategoryListing from "../../components/PartCategoryListing";

const MotorcycleHelmetsRidingGearPage = () => {
  return (
    <PartCategoryListing
      category="helmets-riding-gear"
      vehicleType="motorcycle"
      title={{
        en: "Motorcycle Helmets & Riding Gear",
        bn: "মোটরসাইকেলের হেলমেট ও রাইডিং গিয়ার",
      }}
      description={{
        en: "Explore helmets, riding jackets, gloves and essential riding safety gear.",
        bn: "হেলমেট, রাইডিং জ্যাকেট, গ্লাভস ও প্রয়োজনীয় রাইডিং সেফটি গিয়ার খুঁজুন।",
      }}
    />
  );
};

export default MotorcycleHelmetsRidingGearPage;
