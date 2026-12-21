import PartCategoryListing from "../../components/PartCategoryListing";

const BrakesSuspensionPage = () => {
  return (
    <PartCategoryListing
      category="brakes-suspension"
      vehicleType="car"
      title={{
        en: "Car Brakes & Suspension Parts",
        bn: "গাড়ির ব্রেক ও সাসপেনশন পার্টস",
      }}
      description={{
        en: "Find brake pads, discs, suspension components and steering parts.",
        bn: "ব্রেক প্যাড, ডিস্ক, সাসপেনশন কম্পোনেন্ট ও স্টিয়ারিং পার্টস খুঁজুন।",
      }}
    />
  );
};

export default BrakesSuspensionPage;
