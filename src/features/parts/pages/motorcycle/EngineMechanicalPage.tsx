import PartCategoryListing from "../../components/PartCategoryListing";

const MotorcycleEngineMechanicalPage = () => {
  return (
    <PartCategoryListing
      category="engine-mechanical"
      vehicleType="motorcycle"
      title={{
        en: "Motorcycle Engine & Mechanical Parts",
        bn: "মোটরসাইকেলের ইঞ্জিন ও মেকানিক্যাল পার্টস",
      }}
      description={{
        en: "Find motorcycle engine components and mechanical replacement parts.",
        bn: "মোটরসাইকেলের ইঞ্জিন কম্পোনেন্ট ও মেকানিক্যাল রিপ্লেসমেন্ট পার্টস খুঁজুন।",
      }}
    />
  );
};

export default MotorcycleEngineMechanicalPage;
