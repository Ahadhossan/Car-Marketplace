import PartCategoryListing from "../../components/PartCategoryListing";

const BicycleBrakesWheelsPage = () => {
  return (
    <PartCategoryListing
      category="brakes-wheels"
      vehicleType="bicycle"
      title={{
        en: "Bicycle Brakes & Wheels",
        bn: "সাইকেলের ব্রেক ও চাকা",
      }}
      description={{
        en: "Explore bicycle brake systems, wheels, rims and related components.",
        bn: "সাইকেলের ব্রেক সিস্টেম, চাকা, রিম ও সংশ্লিষ্ট যন্ত্রাংশ খুঁজুন।",
      }}
    />
  );
};

export default BicycleBrakesWheelsPage;
