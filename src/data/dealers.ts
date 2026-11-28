export interface Dealer {
  id: string;
  slug: string;
  name: string;
  type: "authorized-dealer" | "registered-showroom";

  logo: string;
  coverImage: string;

  description: string;
  location: string;
  address: string;

  phone: string;
  email: string;
  website?: string;

  verified: boolean;
  joinedAt: string;
  establishedYear: number;

  businessHours: {
    days: string;
    hours: string;
  };

  specialties: string[];

  totalCarsSold: number;

  socialLinks?: {
    facebook?: string;
    instagram?: string;
    youtube?: string;
  };
}

export const dealers: Dealer[] = [
  {
    id: "dealer-001",
    slug: "autonest-motors-dhaka",
    name: "AutoNest Motors",
    type: "authorized-dealer",
    logo: "AM",
    coverImage:
      "https://images.unsplash.com/photo-1562519819-016930ada31b?auto=format&fit=crop&w=1200&q=85",
    description:
      "AutoNest Motors is a sample authorized dealership offering a premium selection of new vehicles, professional customer service and a convenient car buying experience.",
    location: "Dhaka",
    address: "Tejgaon, Dhaka, Bangladesh",
    phone: "+8801700000001",
    email: "info@autonestmotors.example",
    website: "https://example.com",
    verified: true,
    joinedAt: "2026-01-10",
    establishedYear: 2018,
    businessHours: {
      days: "Saturday - Thursday",
      hours: "10:00 AM - 8:00 PM",
    },
    specialties: ["Toyota", "Honda", "SUV", "Hybrid Cars"],
    totalCarsSold: 125,
    socialLinks: {
      facebook: "https://facebook.com",
      instagram: "https://instagram.com",
      youtube: "https://youtube.com",
    },
  },
  {
    id: "dealer-002",
    slug: "premium-motors-chattogram",
    name: "Premium Motors",
    type: "registered-showroom",
    logo: "PM",
    coverImage:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=85",
    description:
      "Premium Motors is a sample registered showroom providing a curated range of modern vehicles and personalized assistance for car buyers.",
    location: "Chattogram",
    address: "Agrabad, Chattogram, Bangladesh",
    phone: "+8801700000002",
    email: "contact@premiummotors.example",
    website: "https://example.com",
    verified: true,
    joinedAt: "2026-02-15",
    establishedYear: 2020,
    businessHours: {
      days: "Saturday - Thursday",
      hours: "10:00 AM - 8:00 PM",
    },
    specialties: ["Honda", "Toyota", "Sedan", "SUV"],
    totalCarsSold: 86,
    socialLinks: {
      facebook: "https://facebook.com",
      instagram: "https://instagram.com",
    },
  },
];
