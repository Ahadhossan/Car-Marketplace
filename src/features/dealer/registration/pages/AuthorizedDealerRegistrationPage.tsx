import { useState, type FormEvent, type ChangeEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileText,
  ShieldCheck,
  Upload,
} from "lucide-react";
import toast from "react-hot-toast";

import { useDealerAuthStore } from "../../../../store/dealerAuthStore";

export default function AuthorizedDealerRegistrationPage() {
  const navigate = useNavigate();

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const completeDealerRegistration = useDealerAuthStore(
    (state) => state.completeDealerRegistration,
  );

  const [businessName, setBusinessName] = useState(
    currentDealer?.businessName ?? "",
  );
  const [authorizedBrand, setAuthorizedBrand] = useState("");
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

  const [authorizationDocuments, setAuthorizationDocuments] = useState<
    string[]
  >(currentDealer?.authorizationDocuments ?? []);

  const [submitting, setSubmitting] = useState(false);

  // Authentication guard.
  if (!currentDealer) {
    return (
      <Navigate
        to="/dealer/login"
        replace
        state={{
          accountType: "authorized-dealer",
          from: "/dealer/dashboard/complete-registration/authorized-dealer",
        }}
      />
    );
  }

  // Category guard: showroom accounts cannot complete dealer registration.
  if (currentDealer.registrationCategory !== "authorized-dealer") {
    return (
      <Navigate
        to={
          currentDealer.registrationCategory === "registered-showroom"
            ? "/dealer/dashboard/complete-registration/registered-showroom"
            : "/dealer/login"
        }
        replace
      />
    );
  }

  const handleDocumentChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);

    setAuthorizationDocuments((previous) => [
      ...previous,
      ...files.map((file) => file.name),
    ]);

    // Allow selecting the same file again.
    event.target.value = "";
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submitting) return;

    if (
      !businessName.trim() ||
      !authorizedBrand.trim() ||
      !licenseNumber.trim() ||
      !address.trim() ||
      !contactPerson.trim() ||
      !phone.trim() ||
      !email.trim()
    ) {
      toast.error("Please complete all required business information.");
      return;
    }

    if (!/^01[3-9]\d{8}$/.test(phone.trim())) {
      toast.error("Please enter a valid Bangladesh mobile number.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error("Please enter a valid business email address.");
      return;
    }

    if (description.trim().length > 3000) {
      toast.error("Business description cannot exceed 3000 characters.");
      return;
    }

    const parsedSpecialties = specialties
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    setSubmitting(true);

    const result = completeDealerRegistration({
      category: "authorized-dealer",
      businessName: businessName.trim(),
      address: address.trim(),
      phone: phone.trim(),
      email: email.trim(),
      licenseNumber: licenseNumber.trim(),
      contactPerson: contactPerson.trim(),
      description: description.trim(),
      specialties: [
        authorizedBrand.trim(),
        ...parsedSpecialties.filter(
          (item) => item.toLowerCase() !== authorizedBrand.trim().toLowerCase(),
        ),
      ],
      authorizationDocuments,
    });

    if (!result.success) {
      setSubmitting(false);
      toast.error(result.message);
      return;
    }

    toast.success("Authorized Dealer registration submitted successfully.");

    navigate("/dealer/dashboard", { replace: true });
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
            <ShieldCheck size={28} className="text-[var(--accent)]" />
          </div>

          <div className="min-w-0">
            <h1 className="text-xl font-bold text-[var(--text)] sm:text-2xl">
              Authorized Dealer Registration
            </h1>

            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Provide your dealership information and brand authorization
              details to complete your AutoNest dealer registration.
            </p>
          </div>
        </div>
      </div>

      {/* Registration Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/5 p-4">
        <CheckCircle2
          size={19}
          className="mt-0.5 shrink-0 text-[var(--accent)]"
        />

        <div>
          <p className="text-sm font-semibold text-[var(--text)]">
            Authorized Dealer Verification
          </p>

          <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
            Your registration will remain pending until your business
            information and authorization documents have been reviewed.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Business Information */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <Building2 size={21} className="text-[var(--accent)]" />

            <div>
              <h2 className="font-bold text-[var(--text)]">
                Business Information
              </h2>

              <p className="mt-1 text-xs text-[var(--muted)]">
                Enter your dealership's official information.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Dealership / Business Name *
              </label>

              <input
                type="text"
                required
                value={businessName}
                onChange={(event) => setBusinessName(event.target.value)}
                placeholder="Enter your dealership name"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Authorized Brand / Manufacturer *
              </label>

              <input
                type="text"
                required
                value={authorizedBrand}
                onChange={(event) => setAuthorizedBrand(event.target.value)}
                placeholder="e.g. Toyota, Honda, BMW"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
              />

              <p className="mt-1.5 text-xs text-[var(--muted)]">
                Enter the vehicle brand you are officially authorized to sell.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Trade / Business License Number *
              </label>

              <input
                type="text"
                required
                value={licenseNumber}
                onChange={(event) => setLicenseNumber(event.target.value)}
                placeholder="Enter license number"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Business Address *
              </label>

              <input
                type="text"
                required
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Enter business address"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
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
              Provide the primary contact person's details.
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
                Business Phone *
              </label>

              <input
                type="tel"
                required
                inputMode="numeric"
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
                Business Email *
              </label>

              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="business@example.com"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
              />
            </div>
          </div>
        </section>

        {/* Dealership Details */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
          <div className="mb-5">
            <h2 className="font-bold text-[var(--text)]">Dealership Details</h2>

            <p className="mt-1 text-xs text-[var(--muted)]">
              Tell customers about your dealership.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Business Description
              </label>

              <textarea
                rows={4}
                maxLength={3000}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe your dealership and business activities..."
                className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
              />

              <p className="mt-1 text-right text-xs text-[var(--muted)]">
                {description.length}/3000
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Other Brands / Specialties
              </label>

              <input
                type="text"
                value={specialties}
                onChange={(event) => setSpecialties(event.target.value)}
                placeholder="e.g. Sedan, SUV, Hybrid (separate with commas)"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
              />

              <p className="mt-1.5 text-xs text-[var(--muted)]">
                Separate multiple entries with commas.
              </p>
            </div>
          </div>
        </section>

        {/* Authorization Documents */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <FileText size={21} className="text-[var(--accent)]" />

            <div>
              <h2 className="font-bold text-[var(--text)]">
                Authorization Documents
              </h2>

              <p className="mt-1 text-xs text-[var(--muted)]">
                Select your official brand authorization documents.
              </p>
            </div>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--border)] bg-[var(--background)] px-4 py-8 text-center transition hover:border-[var(--accent)]">
            <Upload size={27} className="text-[var(--accent)]" />

            <span className="mt-3 text-sm font-semibold text-[var(--text)]">
              Upload Authorization Documents
            </span>

            <span className="mt-1 text-xs text-[var(--muted)]">
              PDF, JPG, PNG
            </span>

            <input
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleDocumentChange}
              className="hidden"
            />
          </label>

          {authorizationDocuments.length > 0 && (
            <div className="mt-4 space-y-2">
              {authorizationDocuments.map((document, index) => (
                <div
                  key={`${document}-${index}`}
                  className="flex items-center gap-2 rounded-lg bg-[var(--surface-secondary)] p-3"
                >
                  <FileText
                    size={16}
                    className="shrink-0 text-[var(--accent)]"
                  />

                  <span className="min-w-0 break-all text-xs text-[var(--text)]">
                    {document}
                  </span>
                </div>
              ))}
            </div>
          )}

          <p className="mt-3 text-xs leading-5 text-[var(--muted)]">
            Demo mode: selected file names are saved locally. Actual document
            uploads and verification will require backend integration.
          </p>
        </section>

        {/* Submit */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <Link
            to="/dealer/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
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
