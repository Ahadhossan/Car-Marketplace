import PartCategoryListing from "../../components/PartCategoryListing";

const MotorcycleElectricalLightingPage = () => {
  return (
    <PartCategoryListing
      category="electrical-electronics"
      vehicleType="motorcycle"
      title={{
        en: "Motorcycle Electrical & Lighting",
        bn: "মোটরসাইকেলের ইলেকট্রিক্যাল ও লাইটিং পার্টস",
      }}
      description={{
        en: "Find motorcycle batteries, lights, indicators, wiring and electrical accessories.",
        bn: "মোটরসাইকেলের ব্যাটারি, লাইট, ইন্ডিকেটর, ওয়্যারিং ও ইলেকট্রিক্যাল অ্যাক্সেসরিজ খুঁজুন।",
      }}
    />
  );
};

export default MotorcycleElectricalLightingPage;
