import PartCategoryListing from "../../components/PartCategoryListing";

const BicycleChainsGearsPedalsPage = () => {
  return (
    <PartCategoryListing
      category="chains-gears-pedals"
      vehicleType="bicycle"
      title={{
        en: "Bicycle Chains, Gears & Pedals",
        bn: "সাইকেলের চেইন, গিয়ার ও প্যাডেল",
      }}
      description={{
        en: "Find bicycle chains, gear systems, cranksets and pedals.",
        bn: "সাইকেলের চেইন, গিয়ার সিস্টেম, ক্র্যাঙ্কসেট ও প্যাডেল খুঁজুন।",
      }}
    />
  );
};

export default BicycleChainsGearsPedalsPage;
