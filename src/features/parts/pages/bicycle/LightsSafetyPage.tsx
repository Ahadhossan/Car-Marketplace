import PartCategoryListing from "../../components/PartCategoryListing";

const BicycleLightsSafetyPage = () => {
  return (
    <PartCategoryListing
      category="lights-safety"
      vehicleType="bicycle"
      title={{
        en: "Bicycle Lights & Safety Accessories",
        bn: "সাইকেলের লাইট ও সেফটি অ্যাক্সেসরিজ",
      }}
      description={{
        en: "Explore bicycle headlights, tail lights, reflectors, bells and safety accessories.",
        bn: "সাইকেলের হেডলাইট, টেইল লাইট, রিফ্লেক্টর, বেল ও সেফটি অ্যাক্সেসরিজ খুঁজুন।",
      }}
    />
  );
};

export default BicycleLightsSafetyPage;
