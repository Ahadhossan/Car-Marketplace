import PartCategoryListing from "../../components/PartCategoryListing";

const SafetyAccessoriesPage = () => {
  return (
    <PartCategoryListing
      category="safety-accessories"
      vehicleType="car"
      title={{
        en: "Car Safety & Security Accessories",
        bn: "গাড়ির সেফটি ও সিকিউরিটি অ্যাক্সেসরিজ",
      }}
      description={{
        en: "Find essential safety equipment, security systems and emergency accessories for your car.",
        bn: "আপনার গাড়ির জন্য প্রয়োজনীয় সেফটি ইকুইপমেন্ট, সিকিউরিটি সিস্টেম ও জরুরি অ্যাক্সেসরিজ খুঁজুন।",
      }}
    />
  );
};

export default SafetyAccessoriesPage;
