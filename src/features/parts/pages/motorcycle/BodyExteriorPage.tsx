import PartCategoryListing from "../../components/PartCategoryListing";

const MotorcycleBodyExteriorPage = () => {
  return (
    <PartCategoryListing
      category="body-exterior"
      vehicleType="motorcycle"
      title={{
        en: "Motorcycle Body & Exterior Parts",
        bn: "মোটরসাইকেলের বডি ও এক্সটেরিয়র পার্টস",
      }}
      description={{
        en: "Explore motorcycle body panels, mirrors, mudguards and exterior accessories.",
        bn: "মোটরসাইকেলের বডি প্যানেল, মিরর, মাডগার্ড ও এক্সটেরিয়র অ্যাক্সেসরিজ খুঁজুন।",
      }}
    />
  );
};

export default MotorcycleBodyExteriorPage;
