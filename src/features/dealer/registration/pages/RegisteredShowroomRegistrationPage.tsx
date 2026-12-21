import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileText,
  ImagePlus,
  Store,
  Upload,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

import { useDealerAuthStore } from "../../../../store/dealerAuthStore";

export default function RegisteredShowroomRegistrationPage() {
  const navigate = useNavigate();

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const completeDealerRegistration = useDealerAuthStore(
    (state) => state.completeDealerRegistration,
  );

  const [showroomName, setShowroomName] = useState(
    currentDealer?.businessName ?? "",
  );

  const [licenseNumber, setLicenseNumber] = useState(
    currentDealer?.licenseNumber ?? "",
  );

  const [address, setAddress] = useState(currentDealer?.address ?? "");

  const [contactPerson, setContactPerson] = useState(
    currentDealer?.contactPerson ?? "",
  );

  const [phone, setPhone] = useState(currentDealer?.phone ?? "");

  const [email, setEmail] = useState(currentDealer?.email ?? "");

  const [description, setDescription] = useState(
    currentDealer?.description ?? "",
  );

  const [specialties, setSpecialties] = useState(
    currentDealer?.specialties?.join(", ") ?? "",
  );

  const [showroomPhotos, setShowroomPhotos] = useState<string[]>(
    currentDealer?.showroomPhotos ?? [],
  );

  const [businessDocuments, setBusinessDocuments] = useState<string[]>(
    currentDealer?.businessDocuments ?? [],
  );

  const [submitting, setSubmitting] = useState(false);

  // Authentication guard
  if (!currentDealer) {
    return (
      <Navigate
        to="/showroom/login"
        replace
        state={{
          accountType: "registered-showroom",
          from: "/dealer/dashboard/complete-registration/registered-showroom",
        }}
      />
    );
  }

  // Registration category guard
  if (currentDealer.registrationCategory !== "registered-showroom") {
    if (currentDealer.registrationCategory === "authorized-dealer") {
      return (
        <Navigate
          to="/dealer/dashboard/complete-registration/authorized-dealer"
          replace
        />
      );
    }

    return (
      <Navigate
        to="/showroom/login"
        replace
        state={{
          accountType: "registered-showroom",
        }}
      />
    );
  }

  const handleShowroomPhotos = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);

    setShowroomPhotos((previous) => [
      ...previous,
      ...files.map((file) => file.name),
    ]);

    event.target.value = "";
  };

  const handleBusinessDocuments = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);

    setBusinessDocuments((previous) => [
      ...previous,
      ...files.map((file) => file.name),
    ]);

    event.target.value = "";
  };

  const removePhoto = (index: number) => {
    setShowroomPhotos((previous) =>
      previous.filter((_, photoIndex) => photoIndex !== index),
    );
  };

  const removeDocument = (index: number) => {
    setBusinessDocuments((previous) =>
      previous.filter((_, documentIndex) => documentIndex !== index),
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submitting) return;

    if (
      !showroomName.trim() ||
      !licenseNumber.trim() ||
      !address.trim() ||
      !contactPerson.trim() ||
      !phone.trim() ||
      !email.trim()
    ) {
      toast.error("Please complete all required fields.");
      return;
    }

    if (!/^01[3-9]\d{8}$/.test(phone.trim())) {
      toast.error("Please enter a valid Bangladesh mobile number.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (description.trim().length > 3000) {
      toast.error("Description cannot exceed 3000 characters.");
      return;
    }

    const parsedSpecialties = specialties
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    setSubmitting(true);

    try {
      const result = completeDealerRegistration({
        category: "registered-showroom",
        businessName: showroomName.trim(),
        address: address.trim(),
        phone: phone.trim(),
        email: email.trim(),
        licenseNumber: licenseNumber.trim(),
        contactPerson: contactPerson.trim(),
        description: description.trim(),
        specialties: parsedSpecialties,
        showroomPhotos,
        businessDocuments,
      });

      if (!result.success) {
        toast.error(result.message);
        setSubmitting(false);
        return;
      }

      toast.success("Showroom registration submitted successfully.");

      navigate("/dealer/dashboard", { replace: true });
    } catch {
      toast.error("Registration could not be submitted. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      {/* Header */}
      <div>
        <Link
          to="/dealer/dashboard"
          className="inline-flex items-center gap-2 text-sm text-[var(--muted)] transition hover:text-[var(--accent)]"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mt-5 flex items-start gap-3 sm:gap-4">
          <div className="shrink-0 rounded-2xl bg-[var(--accent)]/10 p-3">
            <Store size={28} className="text-[var(--accent)]" />
          </div>

          <div className="min-w-0">
            <h1 className="text-xl font-bold text-[var(--text)] sm:text-2xl">
              Registered Showroom Registration
            </h1>

            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Register your independent car showroom on AutoNest. Provide your
              showroom information and supporting business documents.
            </p>
          </div>
        </div>
      </div>

      {/* Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/5 p-4">
        <CheckCircle2
          size={19}
          className="mt-0.5 shrink-0 text-[var(--accent)]"
        />

        <div>
          <p className="text-sm font-semibold text-[var(--text)]">
            Showroom Verification
          </p>

          <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
            Your showroom registration will be submitted for review. Your
            listing will show a Pending Verification status until the
            registration is approved.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Showroom Information */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <Building2 size={21} className="text-[var(--accent)]" />

            <div>
              <h2 className="font-bold text-[var(--text)]">
                Showroom Information
              </h2>

              <p className="mt-1 text-xs text-[var(--muted)]">
                Provide your official showroom details.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Showroom Name *
              </label>

              <input
                type="text"
                required
                value={showroomName}
                onChange={(event) => setShowroomName(event.target.value)}
                placeholder="Enter your showroom name"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Trade / Business License Number *
              </label>

              <input
                type="text"
                required
                value={licenseNumber}
                onChange={(event) => setLicenseNumber(event.target.value)}
                placeholder="Enter your trade license number"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Showroom Address *
              </label>

              <textarea
                rows={3}
                required
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Enter your complete showroom address"
                className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
              />
            </div>
          </div>
        </section>

        {/* Contact Information */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
          <div className="mb-5">
            <h2 className="font-bold text-[var(--text)]">
              Contact Information
            </h2>

            <p className="mt-1 text-xs text-[var(--muted)]">
              Enter your showroom's primary contact details.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Contact Person *
              </label>

              <input
                type="text"
                required
                value={contactPerson}
                onChange={(event) => setContactPerson(event.target.value)}
                placeholder="Enter contact person's name"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Showroom Phone *
              </label>

              <input
                type="tel"
                required
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="01XXXXXXXXX"
                pattern="01[3-9][0-9]{8}"
                title="Enter a valid 11-digit Bangladesh mobile number"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Showroom Email *
              </label>

              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="showroom@example.com"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
              />
            </div>
          </div>
        </section>

        {/* Showroom Details */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
          <div className="mb-5">
            <h2 className="font-bold text-[var(--text)]">Showroom Details</h2>

            <p className="mt-1 text-xs text-[var(--muted)]">
              Introduce your showroom and the vehicles you specialize in.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Showroom Description
              </label>

              <textarea
                rows={4}
                maxLength={3000}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Tell customers about your showroom..."
                className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
              />

              <p className="mt-1 text-right text-xs text-[var(--muted)]">
                {description.length}/3000
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Vehicle Specialties
              </label>

              <input
                type="text"
                value={specialties}
                onChange={(event) => setSpecialties(event.target.value)}
                placeholder="e.g. Sedan, SUV, Hybrid, Luxury Cars"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
              />

              <p className="mt-1.5 text-xs text-[var(--muted)]">
                Separate multiple specialties with commas.
              </p>
            </div>
          </div>
        </section>

        {/* Showroom Photos */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <ImagePlus size={21} className="text-[var(--accent)]" />

            <div>
              <h2 className="font-bold text-[var(--text)]">Showroom Photos</h2>

              <p className="mt-1 text-xs text-[var(--muted)]">
                Select photos of your showroom.
              </p>
            </div>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--border)] bg-[var(--background)] px-4 py-8 text-center transition hover:border-[var(--accent)]">
            <Upload size={27} className="text-[var(--accent)]" />

            <span className="mt-3 text-sm font-semibold text-[var(--text)]">
              Upload Showroom Photos
            </span>

            <span className="mt-1 text-xs text-[var(--muted)]">
              JPG, JPEG or PNG
            </span>

            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={handleShowroomPhotos}
              className="hidden"
            />
          </label>

          {showroomPhotos.length > 0 && (
            <div className="mt-4 space-y-2">
              {showroomPhotos.map((photo, index) => (
                <div
                  key={`${photo}-${index}`}
                  className="flex min-w-0 items-center justify-between gap-3 rounded-lg bg-[var(--surface-secondary)] p-3"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <ImagePlus
                      size={16}
                      className="shrink-0 text-[var(--accent)]"
                    />

                    <span className="min-w-0 break-all text-xs text-[var(--text)]">
                      {photo}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => removePhoto(index)}
                    className="shrink-0 rounded-lg p-1.5 text-[var(--muted)] transition hover:bg-red-500/10 hover:text-red-500"
                    aria-label={`Remove ${photo}`}
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Business Documents */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <FileText size={21} className="text-[var(--accent)]" />

            <div>
              <h2 className="font-bold text-[var(--text)]">
                Business Documents
              </h2>

              <p className="mt-1 text-xs text-[var(--muted)]">
                Upload your trade license and supporting documents.
              </p>
            </div>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--border)] bg-[var(--background)] px-4 py-8 text-center transition hover:border-[var(--accent)]">
            <Upload size={27} className="text-[var(--accent)]" />

            <span className="mt-3 text-sm font-semibold text-[var(--text)]">
              Upload Business Documents
            </span>

            <span className="mt-1 text-xs text-[var(--muted)]">
              PDF, JPG, JPEG or PNG
            </span>

            <input
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleBusinessDocuments}
              className="hidden"
            />
          </label>

          {businessDocuments.length > 0 && (
            <div className="mt-4 space-y-2">
              {businessDocuments.map((document, index) => (
                <div
                  key={`${document}-${index}`}
                  className="flex min-w-0 items-center justify-between gap-3 rounded-lg bg-[var(--surface-secondary)] p-3"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <FileText
                      size={16}
                      className="shrink-0 text-[var(--accent)]"
                    />

                    <span className="min-w-0 break-all text-xs text-[var(--text)]">
                      {document}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeDocument(index)}
                    className="shrink-0 rounded-lg p-1.5 text-[var(--muted)] transition hover:bg-red-500/10 hover:text-red-500"
                    aria-label={`Remove ${document}`}
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <p className="mt-3 text-xs leading-5 text-[var(--muted)]">
            Demo mode: only selected file names are saved locally. Actual file
            storage and document verification require backend integration.
          </p>
        </section>

        {/* Submit */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <Link
            to="/dealer/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
          >
            <ArrowLeft size={17} />
            Back
          </Link>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Submitting..." : "Submit Registration"}
            <ArrowRight size={17} />
          </button>
        </div>
      </form>
    </div>
  );
}
