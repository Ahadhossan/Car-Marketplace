import PartCategoryListing from "../../components/PartCategoryListing";

const MotorcycleLubricantsAccessoriesPage = () => {
  return (
    <PartCategoryListing
      category="lubricants-accessories"
      vehicleType="motorcycle"
      title={{
        en: "Motorcycle Lubricants & Accessories",
        bn: "মোটরসাইকেলের লুব্রিকেন্ট ও অ্যাক্সেসরিজ",
      }}
      description={{
        en: "Explore motorcycle engine oils, lubricants, cleaning products and maintenance accessories.",
        bn: "মোটরসাইকেলের ইঞ্জিন অয়েল, লুব্রিকেন্ট, ক্লিনিং প্রোডাক্ট ও মেইনটেন্যান্স অ্যাক্সেসরিজ খুঁজুন।",
      }}
    />
  );
};

export default MotorcycleLubricantsAccessoriesPage;
