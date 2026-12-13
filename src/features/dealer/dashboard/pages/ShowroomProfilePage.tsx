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
  UserRound,
} from "lucide-react";
import toast from "react-hot-toast";

import { useDealerAuthStore } from "../../../../store/dealerAuthStore";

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
    contactPerson: "",
    description: "",
    logo: "",
    coverImage: "",
    specialties: "",
    showPhone: true,
    showWhatsApp: true,
  });

  useEffect(() => {
    if (!currentDealer) return;

    setFormData({
      businessName: currentDealer.businessName ?? "",
      phone: currentDealer.phone ?? "",
      address: currentDealer.address ?? "",
      contactPerson: currentDealer.contactPerson ?? "",
      description: currentDealer.description ?? "",
      logo: currentDealer.logo ?? "",
      coverImage: currentDealer.coverImage ?? "",
      specialties: currentDealer.specialties?.join(", ") ?? "",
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
                Manage your showroom logo and cover image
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
