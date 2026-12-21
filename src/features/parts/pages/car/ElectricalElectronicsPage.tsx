import PartCategoryListing from "../../components/PartCategoryListing";

const ElectricalElectronicsPage = () => {
  return (
    <PartCategoryListing
      category="electrical-electronics"
      vehicleType="car"
      title={{
        en: "Car Electrical & Electronics",
        bn: "গাড়ির ইলেকট্রিক্যাল ও ইলেকট্রনিক্স পার্টস",
      }}
      description={{
        en: "Explore electrical components and electronic accessories for your car.",
        bn: "আপনার গাড়ির জন্য ইলেকট্রিক্যাল কম্পোনেন্ট ও ইলেকট্রনিক্স অ্যাক্সেসরিজ খুঁজুন।",
      }}
    />
  );
};

export default ElectricalElectronicsPage;
