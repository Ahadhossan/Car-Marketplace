import PartCategoryListing from "../../components/PartCategoryListing";

const BicycleSaddlesHandlebarsPage = () => {
  return (
    <PartCategoryListing
      category="saddles-handlebars"
      vehicleType="bicycle"
      title={{
        en: "Bicycle Saddles & Handlebars",
        bn: "সাইকেলের স্যাডল ও হ্যান্ডেলবার",
      }}
      description={{
        en: "Find comfortable bicycle saddles, handlebars, grips and related accessories.",
        bn: "আরামদায়ক সাইকেল স্যাডল, হ্যান্ডেলবার, গ্রিপ ও সংশ্লিষ্ট অ্যাক্সেসরিজ খুঁজুন।",
      }}
    />
  );
};

export default BicycleSaddlesHandlebarsPage;
