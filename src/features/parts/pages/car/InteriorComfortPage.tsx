import PartCategoryListing from "../../components/PartCategoryListing";

const InteriorComfortPage = () => {
  return (
    <PartCategoryListing
      category="interior-comfort"
      vehicleType="car"
      title={{
        en: "Car Interior & Comfort Accessories",
        bn: "গাড়ির ইন্টেরিয়র ও কমফোর্ট অ্যাক্সেসরিজ",
      }}
      description={{
        en: "Discover seat covers, floor mats, interior accessories and comfort upgrades.",
        bn: "সিট কভার, ফ্লোর ম্যাট, ইন্টেরিয়র অ্যাক্সেসরিজ ও আরামদায়ক আপগ্রেড খুঁজুন।",
      }}
    />
  );
};

export default InteriorComfortPage;
