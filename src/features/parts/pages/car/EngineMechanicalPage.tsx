import PartCategoryListing from "../../components/PartCategoryListing";

const EngineMechanicalPage = () => {
  return (
    <PartCategoryListing
      category="engine-mechanical"
      vehicleType="car"
      title={{
        en: "Car Engine & Mechanical Parts",
        bn: "গাড়ির ইঞ্জিন ও মেকানিক্যাল পার্টস",
      }}
      description={{
        en: "Find engine components and mechanical parts for your car.",
        bn: "আপনার গাড়ির জন্য ইঞ্জিনের যন্ত্রাংশ ও মেকানিক্যাল পার্টস খুঁজুন।",
      }}
    />
  );
};

export default EngineMechanicalPage;
