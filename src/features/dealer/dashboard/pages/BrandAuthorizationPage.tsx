import { useEffect, useState, type FormEvent } from "react";
import {
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  FileText,
  Building2,
  ExternalLink,
  Search,
} from "lucide-react";
import toast from "react-hot-toast";

import { useDealerAuthStore } from "../../../../store/dealerAuthStore";

interface BrandAuthorization {
  id: string;
  brandName: string;
  manufacturer: string;
  certificateNumber: string;
  issueDate: string;
  expiryDate: string;
  certificateUrl: string;
  createdAt: string;
}

const getStorageKey = (dealerId: string) =>
  `autonest-brand-authorizations-${dealerId}`;

const emptyForm = {
  brandName: "",
  manufacturer: "",
  certificateNumber: "",
  issueDate: "",
  expiryDate: "",
  certificateUrl: "",
};

type AuthorizationForm = typeof emptyForm;

const BrandAuthorizationPage = () => {
  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const [authorizations, setAuthorizations] = useState<BrandAuthorization[]>(
    [],
  );

  const [form, setForm] = useState<AuthorizationForm>(emptyForm);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (!currentDealer?.id) return;

    try {
      const savedData = localStorage.getItem(getStorageKey(currentDealer.id));

      setAuthorizations(savedData ? JSON.parse(savedData) : []);
    } catch {
      setAuthorizations([]);
      toast.error("Unable to load authorization records.");
    }
  }, [currentDealer?.id]);

  const saveAuthorizations = (records: BrandAuthorization[]) => {
    if (!currentDealer?.id) return;

    try {
      localStorage.setItem(
        getStorageKey(currentDealer.id),
        JSON.stringify(records),
      );

      setAuthorizations(records);
    } catch {
      toast.error("Unable to save authorization records.");
    }
  };

  const openAddModal = () => {
    setForm(emptyForm);
    setEditingId(null);
    setIsModalOpen(true);
  };

  const openEditModal = (item: BrandAuthorization) => {
    setForm({
      brandName: item.brandName,
      manufacturer: item.manufacturer,
      certificateNumber: item.certificateNumber,
      issueDate: item.issueDate,
      expiryDate: item.expiryDate,
      certificateUrl: item.certificateUrl,
    });

    setEditingId(item.id);
    setIsModalOpen(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!currentDealer?.id) {
      toast.error("Please login to continue.");
      return;
    }

    if (form.expiryDate && form.issueDate && form.expiryDate < form.issueDate) {
      toast.error("Expiry date cannot be before issue date.");
      return;
    }

    if (editingId) {
      const updatedRecords = authorizations.map((item) =>
        item.id === editingId ? { ...item, ...form } : item,
      );

      saveAuthorizations(updatedRecords);
      toast.success("Authorization updated successfully.");
    } else {
      const newRecord: BrandAuthorization = {
        id: `brand-auth-${Date.now()}`,
        ...form,
        createdAt: new Date().toISOString(),
      };

      saveAuthorizations([...authorizations, newRecord]);
      toast.success("Brand authorization added successfully.");
    }

    setIsModalOpen(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this authorization?",
    );

    if (!confirmed) return;

    saveAuthorizations(authorizations.filter((item) => item.id !== id));

    toast.success("Authorization deleted successfully.");
  };

  const getStatus = (expiryDate: string) => {
    if (!expiryDate) return "Pending";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiry = new Date(`${expiryDate}T00:00:00`);

    if (Number.isNaN(expiry.getTime())) return "Pending";

    return expiry < today ? "Expired" : "Active";
  };

  const filteredAuthorizations = authorizations.filter((item) =>
    `${item.brandName} ${item.manufacturer} ${item.certificateNumber}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase()),
  );

  const activeCount = authorizations.filter(
    (item) => getStatus(item.expiryDate) === "Active",
  ).length;

  const expiredCount = authorizations.filter(
    (item) => getStatus(item.expiryDate) === "Expired",
  ).length;

  if (!currentDealer) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
        <ShieldCheck size={40} className="mx-auto mb-3 text-[var(--muted)]" />
        <h2 className="text-lg font-semibold text-[var(--text)]">
          Dealer Login Required
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Please login to manage your brand authorizations.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <ShieldCheck size={22} className="text-[var(--accent)]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              Authorized Dealer
            </span>
          </div>

          <h1 className="text-2xl font-bold text-[var(--text)]">
            Brand Authorization
          </h1>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Manage your authorized vehicle brands and certificates.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
        >
          <Plus size={18} />
          Add Authorization
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--muted)]">Total Brands</p>
            <Building2 className="text-[var(--muted)]" size={20} />
          </div>
          <h2 className="mt-3 text-2xl font-bold text-[var(--text)]">
            {authorizations.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--muted)]">Active Authorizations</p>
            <ShieldCheck className="text-emerald-500" size={20} />
          </div>
          <h2 className="mt-3 text-2xl font-bold text-[var(--text)]">
            {activeCount}
          </h2>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--muted)]">
              Expired Authorizations
            </p>
            <CalendarDays className="text-red-500" size={20} />
          </div>
          <h2 className="mt-3 text-2xl font-bold text-[var(--text)]">
            {expiredCount}
          </h2>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
        />
        <input
          type="text"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search brand, manufacturer or certificate..."
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-3 pl-11 pr-4 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
        />
      </div>

      {/* Authorization List */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="border-b border-[var(--border)] px-5 py-4">
          <h2 className="font-semibold text-[var(--text)]">
            Authorization Records
          </h2>
        </div>

        {filteredAuthorizations.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <FileText size={42} className="mx-auto mb-3 text-[var(--muted)]" />

            <h3 className="font-semibold text-[var(--text)]">
              {searchTerm
                ? "No matching authorization found"
                : "No Brand Authorization Added"}
            </h3>

            <p className="mt-2 text-sm text-[var(--muted)]">
              {searchTerm
                ? "Try searching with another keyword."
                : "Add your brand authorization details and certificates."}
            </p>

            {!searchTerm && (
              <button
                type="button"
                onClick={openAddModal}
                className="mt-5 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-foreground)]"
              >
                Add Your First Brand
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {filteredAuthorizations.map((item) => {
              const status = getStatus(item.expiryDate);

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
                >
                  <div className="flex min-w-0 gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)]">
                      <Building2 size={22} className="text-[var(--accent)]" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-semibold text-[var(--text)]">
                        {item.brandName}
                      </h3>

                      <p className="mt-1 text-sm text-[var(--muted)]">
                        Manufacturer: {item.manufacturer}
                      </p>

                      <p className="mt-1 text-xs text-[var(--muted)]">
                        Certificate: {item.certificateNumber}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
                        <span>Issued: {item.issueDate || "Not provided"}</span>
                        <span>
                          Expires: {item.expiryDate || "Not provided"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        status === "Active"
                          ? "bg-emerald-500/10 text-emerald-500"
                          : status === "Expired"
                            ? "bg-red-500/10 text-red-500"
                            : "bg-amber-500/10 text-amber-500"
                      }`}
                    >
                      {status}
                    </span>

                    {item.certificateUrl && (
                      <a
                        href={item.certificateUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
                      >
                        Certificate
                        <ExternalLink size={13} />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      aria-label="Edit authorization"
                      className="rounded-lg border border-[var(--border)] p-2 text-[var(--muted)] transition hover:text-[var(--accent)]"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label="Delete authorization"
                      className="rounded-lg border border-[var(--border)] p-2 text-[var(--muted)] transition hover:text-red-500"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] p-5">
              <div>
                <h2 className="text-lg font-bold text-[var(--text)]">
                  {editingId ? "Edit Authorization" : "Add Brand Authorization"}
                </h2>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Enter your official brand authorization information.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--surface-secondary)]"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                    Brand Name *
                  </label>
                  <input
                    required
                    value={form.brandName}
                    onChange={(event) =>
                      setForm({ ...form, brandName: event.target.value })
                    }
                    placeholder="e.g. Toyota"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                    Manufacturer *
                  </label>
                  <input
                    required
                    value={form.manufacturer}
                    onChange={(event) =>
                      setForm({ ...form, manufacturer: event.target.value })
                    }
                    placeholder="e.g. Toyota Motor Corporation"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                    Certificate Number *
                  </label>
                  <input
                    required
                    value={form.certificateNumber}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        certificateNumber: event.target.value,
                      })
                    }
                    placeholder="Enter certificate number"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                    Issue Date *
                  </label>
                  <input
                    required
                    type="date"
                    value={form.issueDate}
                    onChange={(event) =>
                      setForm({ ...form, issueDate: event.target.value })
                    }
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                    Expiry Date *
                  </label>
                  <input
                    required
                    type="date"
                    min={form.issueDate || undefined}
                    value={form.expiryDate}
                    onChange={(event) =>
                      setForm({ ...form, expiryDate: event.target.value })
                    }
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                    Certificate URL
                  </label>
                  <input
                    type="url"
                    value={form.certificateUrl}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        certificateUrl: event.target.value,
                      })
                    }
                    placeholder="https://example.com/certificate.pdf"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  />
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Add a publicly accessible certificate link. File uploads
                    will be integrated with the backend later.
                  </p>
                </div>
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-[var(--border)] pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)]"
                >
                  {editingId ? "Save Changes" : "Add Authorization"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
        <p className="text-xs leading-6 text-[var(--muted)]">
          <strong className="text-[var(--text)]">Demo Notice:</strong>{" "}
          Authorization records are currently stored in this browser's
          localStorage. The displayed Active or Expired status is calculated
          from the expiry date; it does not represent official document
          verification.
        </p>
      </div>
    </div>
  );
};

export default BrandAuthorizationPage;
