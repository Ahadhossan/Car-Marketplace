import PartCategoryListing from "../../components/PartCategoryListing";

const BicycleFramesForksPage = () => {
  return (
    <PartCategoryListing
      category="frames-forks"
      vehicleType="bicycle"
      title={{
        en: "Bicycle Frames & Forks",
        bn: "সাইকেলের ফ্রেম ও ফর্ক",
      }}
      description={{
        en: "Explore bicycle frames, front forks and replacement components.",
        bn: "সাইকেলের ফ্রেম, ফ্রন্ট ফর্ক ও রিপ্লেসমেন্ট কম্পোনেন্ট খুঁজুন।",
      }}
    />
  );
};

export default BicycleFramesForksPage;
