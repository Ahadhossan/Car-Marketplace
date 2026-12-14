import { useEffect, useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import {
  Store,
  MapPin,
  Phone,
  FileText,
  Image,
  ShieldCheck,
  MessageCircle,
  Save,
  Globe,
  Clock,
} from "lucide-react";
import toast from "react-hot-toast";

import { useDealerAuthStore } from "../../../../store/dealerAuthStore";
import { FaFacebook, FaInstagram, FaYoutube } from "react-icons/fa";

function ShowroomProfilePage() {
  const currentDealer = useDealerAuthStore((state) => state.currentDealer);
  const updateDealerProfile = useDealerAuthStore(
    (state) => state.updateDealerProfile,
  );

  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    businessName: "",
    phone: "",
    address: "",
    district: "",
    city: "",
    area: "",
    contactPerson: "",
    description: "",
    logo: "",
    coverImage: "",
    specialties: "",
    businessHoursDays: "",
    businessHoursTime: "",
    website: "",
    facebook: "",
    instagram: "",
    youtube: "",
    showPhone: true,
    showWhatsApp: true,
  });

  useEffect(() => {
    if (!currentDealer) return;

    setFormData({
      businessName: currentDealer.businessName ?? "",
      phone: currentDealer.phone ?? "",
      address: currentDealer.address ?? "",
      district: currentDealer.district ?? "",
      city: currentDealer.city ?? "",
      area: currentDealer.area ?? "",
      contactPerson: currentDealer.contactPerson ?? "",
      description: currentDealer.description ?? "",
      logo: currentDealer.logo ?? "",
      coverImage: currentDealer.coverImage ?? "",
      specialties: currentDealer.specialties?.join(", ") ?? "",
      businessHoursDays: currentDealer.businessHours?.days ?? "",
      businessHoursTime: currentDealer.businessHours?.hours ?? "",
      website: currentDealer.website ?? "",
      facebook: currentDealer.socialLinks?.facebook ?? "",
      instagram: currentDealer.socialLinks?.instagram ?? "",
      youtube: currentDealer.socialLinks?.youtube ?? "",
      showPhone: currentDealer.contactPrivacy?.showPhone ?? true,
      showWhatsApp: currentDealer.contactPrivacy?.showWhatsApp ?? true,
    });
  }, [currentDealer]);

  if (!currentDealer) {
    return <Navigate to="/dealer/login" replace />;
  }

  if (currentDealer.registrationCategory !== "registered-showroom") {
    return <Navigate to="/dealer/dashboard/profile" replace />;
  }

  const handleChange = (
    field: keyof typeof formData,
    value: string | boolean,
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      !formData.businessName.trim() ||
      !formData.phone.trim() ||
      !formData.address.trim() ||
      !formData.contactPerson.trim()
    ) {
      toast.error("Please complete all required fields.");
      return;
    }

    setSaving(true);

    try {
      const response = updateDealerProfile({
        businessName: formData.businessName.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),

        district: formData.district.trim(),
        city: formData.city.trim(),
        area: formData.area.trim(),

        contactPerson: formData.contactPerson.trim(),
        description: formData.description.trim(),

        logo: formData.logo.trim(),
        coverImage: formData.coverImage.trim(),

        specialties: [
          ...new Set(
            formData.specialties
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean),
          ),
        ],

        businessHours: {
          days: formData.businessHoursDays.trim(),
          hours: formData.businessHoursTime.trim(),
        },

        website: formData.website.trim(),

        socialLinks: {
          facebook: formData.facebook.trim(),
          instagram: formData.instagram.trim(),
          youtube: formData.youtube.trim(),
        },

        contactPrivacy: {
          showPhone: formData.showPhone,
          showWhatsApp: formData.showWhatsApp,
        },
      });

      if (response.success) {
        toast.success(response.message);
      } else {
        toast.error(response.message);
      }
    } catch {
      toast.error("Unable to update showroom profile.");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--accent)]";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[var(--foreground)]";

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      {/* Page Header */}
      <div>
        <p className="text-sm font-medium text-[var(--accent)]">
          Showroom Account Settings
        </p>

        <h1 className="mt-1 text-2xl font-bold text-[var(--foreground)] sm:text-3xl">
          Showroom Profile
        </h1>

        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Manage your showroom information and customer contact preferences.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Showroom Information */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-7">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[var(--accent)]/15 p-3">
              <Store className="h-5 w-5 text-[var(--accent)]" />
            </div>

            <div>
              <h2 className="font-bold text-[var(--foreground)]">
                Showroom Information
              </h2>

              <p className="text-xs text-[var(--muted-foreground)]">
                Your showroom's public business details
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Showroom Name *</label>

              <input
                className={inputClass}
                value={formData.businessName}
                onChange={(e) => handleChange("businessName", e.target.value)}
                placeholder="Enter showroom name"
                required
              />
            </div>

            <div>
              <label className={labelClass}>Phone Number *</label>

              <input
                className={inputClass}
                type="tel"
                value={formData.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                placeholder="01XXXXXXXXX"
                required
              />
            </div>

            <div>
              <label className={labelClass}>Contact Person *</label>

              <input
                className={inputClass}
                value={formData.contactPerson}
                onChange={(e) => handleChange("contactPerson", e.target.value)}
                placeholder="Contact person's name"
                required
              />
            </div>

            <div>
              <label className={labelClass}>Showroom Email</label>

              <input
                className={inputClass}
                value={currentDealer.email}
                readOnly
                disabled
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Showroom Address *
                </span>
              </label>

              <textarea
                className={inputClass}
                rows={3}
                value={formData.address}
                onChange={(e) => handleChange("address", e.target.value)}
                placeholder="Enter complete showroom address"
                required
              />
            </div>

            {/* Bangladesh Location */}
            <div>
              <label className={labelClass}>District</label>

              <input
                className={inputClass}
                value={formData.district}
                onChange={(e) => handleChange("district", e.target.value)}
                placeholder="e.g. Dhaka"
              />
            </div>

            <div>
              <label className={labelClass}>City</label>

              <input
                className={inputClass}
                value={formData.city}
                onChange={(e) => handleChange("city", e.target.value)}
                placeholder="e.g. Dhaka North"
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Area</label>

              <input
                className={inputClass}
                value={formData.area}
                onChange={(e) => handleChange("area", e.target.value)}
                placeholder="e.g. Gulshan, Banani, Uttara"
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>
                <span className="inline-flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Showroom Description
                </span>
              </label>

              <textarea
                className={inputClass}
                rows={4}
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder="Describe your showroom and services..."
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Vehicle Specialties</label>

              <input
                className={inputClass}
                value={formData.specialties}
                onChange={(e) => handleChange("specialties", e.target.value)}
                placeholder="Toyota, Honda, Sedan, SUV"
              />

              <p className="mt-2 text-xs text-[var(--muted-foreground)]">
                Separate multiple specialties with commas.
              </p>
            </div>
          </div>
        </section>

        {/* Business Hours */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-7">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[var(--accent)]/15 p-3">
              <Clock className="h-5 w-5 text-[var(--accent)]" />
            </div>

            <div>
              <h2 className="font-bold text-[var(--foreground)]">
                Business Hours
              </h2>

              <p className="text-xs text-[var(--muted-foreground)]">
                Let customers know when your showroom is open.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Opening Days</label>

              <input
                className={inputClass}
                value={formData.businessHoursDays}
                onChange={(e) =>
                  handleChange("businessHoursDays", e.target.value)
                }
                placeholder="Saturday - Thursday"
              />
            </div>

            <div>
              <label className={labelClass}>Opening Hours</label>

              <input
                className={inputClass}
                value={formData.businessHoursTime}
                onChange={(e) =>
                  handleChange("businessHoursTime", e.target.value)
                }
                placeholder="10:00 AM - 8:00 PM"
              />
            </div>
          </div>
        </section>

        {/* Showroom Branding */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-7">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[var(--accent)]/15 p-3">
              <Image className="h-5 w-5 text-[var(--accent)]" />
            </div>

            <div>
              <h2 className="font-bold text-[var(--foreground)]">
                Showroom Branding
              </h2>

              <p className="text-xs text-[var(--muted-foreground)]">
                Manage your showroom logo and cover image.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Showroom Logo URL</label>

              <input
                type="url"
                className={inputClass}
                value={formData.logo}
                onChange={(e) => handleChange("logo", e.target.value)}
                placeholder="https://example.com/logo.png"
              />
            </div>

            <div>
              <label className={labelClass}>Cover Image URL</label>

              <input
                type="url"
                className={inputClass}
                value={formData.coverImage}
                onChange={(e) => handleChange("coverImage", e.target.value)}
                placeholder="https://example.com/cover.jpg"
              />
            </div>
          </div>
        </section>

        {/* Website and Social Links */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-7">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[var(--accent)]/15 p-3">
              <Globe className="h-5 w-5 text-[var(--accent)]" />
            </div>

            <div>
              <h2 className="font-bold text-[var(--foreground)]">
                Website & Social Media
              </h2>

              <p className="text-xs text-[var(--muted-foreground)]">
                Add your showroom's online presence.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className={labelClass}>Website URL</label>

              <input
                type="text"
                className={inputClass}
                value={formData.website}
                onChange={(e) => handleChange("website", e.target.value)}
                placeholder="https://yourshowroom.com"
              />
            </div>

            <div>
              <label className={labelClass}>
                <span className="inline-flex items-center gap-2">
                  <FaFacebook className="h-4 w-4" />
                  Facebook URL
                </span>
              </label>

              <input
                type="text"
                className={inputClass}
                value={formData.facebook}
                onChange={(e) => handleChange("facebook", e.target.value)}
                placeholder="https://facebook.com/yourshowroom"
              />
            </div>

            <div>
              <label className={labelClass}>
                <span className="inline-flex items-center gap-2">
                  <FaInstagram className="h-4 w-4" />
                  Instagram URL
                </span>
              </label>

              <input
                type="text"
                className={inputClass}
                value={formData.instagram}
                onChange={(e) => handleChange("instagram", e.target.value)}
                placeholder="https://instagram.com/yourshowroom"
              />
            </div>

            <div>
              <label className={labelClass}>
                <span className="inline-flex items-center gap-2">
                  <FaYoutube className="h-4 w-4" />
                  YouTube URL
                </span>
              </label>

              <input
                type="text"
                className={inputClass}
                value={formData.youtube}
                onChange={(e) => handleChange("youtube", e.target.value)}
                placeholder="https://youtube.com/@yourshowroom"
              />
            </div>
          </div>
        </section>

        {/* Contact Privacy */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-7">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-[var(--accent)]/15 p-3">
              <ShieldCheck className="h-5 w-5 text-[var(--accent)]" />
            </div>

            <div>
              <h2 className="font-bold text-[var(--foreground)]">
                Contact Privacy
              </h2>

              <p className="text-xs text-[var(--muted-foreground)]">
                Control how customers contact your showroom.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-[var(--border)] p-4">
              <span className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-[var(--muted-foreground)]" />

                <span>
                  <span className="block text-sm font-semibold text-[var(--foreground)]">
                    Show Phone Number
                  </span>

                  <span className="text-xs text-[var(--muted-foreground)]">
                    Allow customers to call your showroom.
                  </span>
                </span>
              </span>

              <input
                type="checkbox"
                checked={formData.showPhone}
                onChange={(e) => handleChange("showPhone", e.target.checked)}
                className="h-5 w-5 accent-[var(--accent)]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-[var(--border)] p-4">
              <span className="flex items-center gap-3">
                <MessageCircle className="h-5 w-5 text-[var(--muted-foreground)]" />

                <span>
                  <span className="block text-sm font-semibold text-[var(--foreground)]">
                    Show WhatsApp Contact
                  </span>

                  <span className="text-xs text-[var(--muted-foreground)]">
                    Allow customers to contact you through WhatsApp.
                  </span>
                </span>
              </span>

              <input
                type="checkbox"
                checked={formData.showWhatsApp}
                onChange={(e) => handleChange("showWhatsApp", e.target.checked)}
                className="h-5 w-5 accent-[var(--accent)]"
              />
            </label>
          </div>
        </section>

        {/* Save */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-bold text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ShowroomProfilePage;
