import PartCategoryListing from "../../components/PartCategoryListing";

const ExteriorBodyPartsPage = () => {
  return (
    <PartCategoryListing
      category="exterior-body-parts"
      vehicleType="car"
      title={{
        en: "Car Exterior & Body Parts",
        bn: "গাড়ির এক্সটেরিয়র ও বডি পার্টস",
      }}
      description={{
        en: "Find exterior body components, mirrors, lights, bumpers and more.",
        bn: "গাড়ির বডি কম্পোনেন্ট, মিরর, লাইট, বাম্পারসহ বিভিন্ন পার্টস খুঁজুন।",
      }}
    />
  );
};

export default ExteriorBodyPartsPage;
