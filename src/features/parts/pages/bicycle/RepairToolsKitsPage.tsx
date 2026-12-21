import PartCategoryListing from "../../components/PartCategoryListing";

const BicycleRepairToolsKitsPage = () => {
  return (
    <PartCategoryListing
      category="repair-tools-kits"
      vehicleType="bicycle"
      title={{
        en: "Bicycle Repair Tools & Kits",
        bn: "সাইকেল মেরামতের টুলস ও কিট",
      }}
      description={{
        en: "Find bicycle repair tools, puncture repair kits, pumps and maintenance equipment.",
        bn: "সাইকেল মেরামতের টুলস, পাংচার রিপেয়ার কিট, পাম্প ও মেইনটেন্যান্স সরঞ্জাম খুঁজুন।",
      }}
    />
  );
};

export default BicycleRepairToolsKitsPage;
