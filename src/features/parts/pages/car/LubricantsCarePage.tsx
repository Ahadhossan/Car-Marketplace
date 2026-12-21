import PartCategoryListing from "../../components/PartCategoryListing";

const LubricantsCarePage = () => {
  return (
    <PartCategoryListing
      category="lubricants-care"
      vehicleType="car"
      title={{
        en: "Car Lubricants & Care Products",
        bn: "গাড়ির লুব্রিকেন্ট ও কেয়ার প্রোডাক্টস",
      }}
      description={{
        en: "Explore engine oils, lubricants, cleaning products and car care essentials.",
        bn: "ইঞ্জিন অয়েল, লুব্রিকেন্ট, ক্লিনিং প্রোডাক্ট ও গাড়ির যত্নের সামগ্রী খুঁজুন।",
      }}
    />
  );
};

export default LubricantsCarePage;
