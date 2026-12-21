import PartCategoryListing from "../../components/PartCategoryListing";

const WheelsTyresPage = () => {
  return (
    <PartCategoryListing
      category="wheels-tyres"
      vehicleType="car"
      title={{
        en: "Car Wheels & Tyres",
        bn: "গাড়ির চাকা ও টায়ার",
      }}
      description={{
        en: "Explore car tyres, alloy wheels, rims and related accessories.",
        bn: "গাড়ির টায়ার, অ্যালয় হুইল, রিম ও সংশ্লিষ্ট অ্যাক্সেসরিজ খুঁজুন।",
      }}
    />
  );
};

export default WheelsTyresPage;
