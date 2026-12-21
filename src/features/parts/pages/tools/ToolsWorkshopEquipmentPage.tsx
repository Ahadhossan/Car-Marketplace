import PartCategoryListing from "../../components/PartCategoryListing";

const ToolsWorkshopEquipmentPage = () => {
  return (
    <PartCategoryListing
      category="tools-workshop-equipment"
      vehicleType="universal"
      title={{
        en: "Tools & Workshop Equipment",
        bn: "টুলস ও ওয়ার্কশপ ইকুইপমেন্ট",
      }}
      description={{
        en: "Explore automotive repair tools, workshop equipment and maintenance essentials.",
        bn: "অটোমোটিভ রিপেয়ার টুলস, ওয়ার্কশপ ইকুইপমেন্ট ও মেইনটেন্যান্স সরঞ্জাম খুঁজুন।",
      }}
    />
  );
};

export default ToolsWorkshopEquipmentPage;
