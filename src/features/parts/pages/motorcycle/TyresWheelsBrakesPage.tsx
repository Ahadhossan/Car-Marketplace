import PartCategoryListing from "../../components/PartCategoryListing";

const MotorcycleTyresWheelsBrakesPage = () => {
  return (
    <PartCategoryListing
      category="tyres-wheels-brakes"
      vehicleType="motorcycle"
      title={{
        en: "Motorcycle Tyres, Wheels & Brakes",
        bn: "মোটরসাইকেলের টায়ার, চাকা ও ব্রেক",
      }}
      description={{
        en: "Find motorcycle tyres, rims, brake pads, discs and related components.",
        bn: "মোটরসাইকেলের টায়ার, রিম, ব্রেক প্যাড, ডিস্ক ও সংশ্লিষ্ট যন্ত্রাংশ খুঁজুন।",
      }}
    />
  );
};

export default MotorcycleTyresWheelsBrakesPage;
