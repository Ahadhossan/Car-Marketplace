import { useEffect, useMemo, useState } from "react";
import {
  FileText,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  ExternalLink,
  ShieldCheck,
  Clock,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import { useDealerAuthStore } from "../../../../store/dealerAuthStore";

type DocumentType =
  | "Trade License"
  | "TIN Certificate"
  | "BIN / VAT Certificate"
  | "Business Registration"
  | "Other";

type BusinessDocument = {
  id: string;
  title: string;
  type: DocumentType;
  documentNumber: string;
  issueDate: string;
  expiryDate: string;
  documentUrl: string;
  createdAt: string;
};

type DocumentForm = Omit<BusinessDocument, "id" | "createdAt">;

const initialForm: DocumentForm = {
  title: "",
  type: "Trade License",
  documentNumber: "",
  issueDate: "",
  expiryDate: "",
  documentUrl: "",
};

const documentTypes: DocumentType[] = [
  "Trade License",
  "TIN Certificate",
  "BIN / VAT Certificate",
  "Business Registration",
  "Other",
];

const getDocumentStatus = (document: BusinessDocument) => {
  if (!document.expiryDate) return "No Expiry";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const expiry = new Date(`${document.expiryDate}T00:00:00`);

  return expiry < today ? "Expired" : "Active";
};

const getStatusStyle = (status: string) => {
  if (status === "Active") {
    return "bg-emerald-500/10 text-emerald-500";
  }

  if (status === "Expired") {
    return "bg-red-500/10 text-red-500";
  }

  return "bg-blue-500/10 text-blue-500";
};

const BusinessDocumentsPage = () => {
  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const dealerId = currentDealer?.id ?? "unknown";

  const storageKey = `autonest-business-documents-${dealerId}`;

  const [documents, setDocuments] = useState<BusinessDocument[]>([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<DocumentForm>(initialForm);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setDocuments(saved ? JSON.parse(saved) : []);
    } catch {
      setDocuments([]);
    }
  }, [storageKey]);

  const saveDocuments = (updatedDocuments: BusinessDocument[]) => {
    setDocuments(updatedDocuments);
    localStorage.setItem(storageKey, JSON.stringify(updatedDocuments));
  };

  const filteredDocuments = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return documents;

    return documents.filter((document) =>
      [document.title, document.type, document.documentNumber].some((value) =>
        value.toLowerCase().includes(query),
      ),
    );
  }, [documents, search]);

  const activeCount = documents.filter(
    (document) => getDocumentStatus(document) === "Active",
  ).length;

  const expiredCount = documents.filter(
    (document) => getDocumentStatus(document) === "Expired",
  ).length;

  const noExpiryCount = documents.filter(
    (document) => getDocumentStatus(document) === "No Expiry",
  ).length;

  const openAddModal = () => {
    setEditingId(null);
    setForm(initialForm);
    setShowModal(true);
  };

  const openEditModal = (document: BusinessDocument) => {
    setEditingId(document.id);

    setForm({
      title: document.title,
      type: document.type,
      documentNumber: document.documentNumber,
      issueDate: document.issueDate,
      expiryDate: document.expiryDate,
      documentUrl: document.documentUrl,
    });

    setShowModal(true);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.title.trim() || !form.documentNumber.trim()) {
      toast.error("Please fill in the required fields.");
      return;
    }

    if (form.issueDate && form.expiryDate && form.expiryDate < form.issueDate) {
      toast.error("Expiry date cannot be earlier than issue date.");
      return;
    }

    if (editingId) {
      const updatedDocuments = documents.map((document) =>
        document.id === editingId ? { ...document, ...form } : document,
      );

      saveDocuments(updatedDocuments);
      toast.success("Document updated successfully.");
    } else {
      const newDocument: BusinessDocument = {
        ...form,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };

      saveDocuments([newDocument, ...documents]);
      toast.success("Document added successfully.");
    }

    setShowModal(false);
    setEditingId(null);
    setForm(initialForm);
  };

  const handleDelete = (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this document?",
    );

    if (!confirmed) return;

    saveDocuments(documents.filter((document) => document.id !== id));
    toast.success("Document deleted successfully.");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="text-[var(--accent)]" size={24} />
            <h1 className="text-2xl font-bold text-[var(--text)]">
              Business Documents
            </h1>
          </div>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Manage your showroom's business documents and certificates.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
        >
          <Plus size={18} />
          Add Document
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--muted)]">Total Documents</p>
            <FileText className="text-[var(--accent)]" size={21} />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-[var(--text)]">
            {documents.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--muted)]">Active</p>
            <ShieldCheck className="text-emerald-500" size={21} />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-[var(--text)]">
            {activeCount}
          </h2>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--muted)]">Expired</p>
            <AlertCircle className="text-red-500" size={21} />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-[var(--text)]">
            {expiredCount}
          </h2>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--muted)]">No Expiry Date</p>
            <Clock className="text-blue-500" size={21} />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-[var(--text)]">
            {noExpiryCount}
          </h2>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          size={19}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
        />
        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search documents by name, type or number..."
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-3 pl-11 pr-4 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
        />
      </div>

      {/* Documents List */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="border-b border-[var(--border)] px-5 py-4">
          <h2 className="font-semibold text-[var(--text)]">Your Documents</h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            {filteredDocuments.length} document(s) found
          </p>
        </div>

        {filteredDocuments.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <FileText
              size={42}
              className="mx-auto text-[var(--muted)] opacity-50"
            />
            <h3 className="mt-4 font-semibold text-[var(--text)]">
              {search ? "No documents found" : "No documents added yet"}
            </h3>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {search
                ? "Try searching with another keyword."
                : "Add your business certificates to keep them organized."}
            </p>

            {!search && (
              <button
                type="button"
                onClick={openAddModal}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)]"
              >
                <Plus size={17} />
                Add Your First Document
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {filteredDocuments.map((document) => {
              const status = getDocumentStatus(document);

              return (
                <div
                  key={document.id}
                  className="flex flex-col gap-4 p-5 transition hover:bg-[var(--surface-secondary)] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)]">
                      <FileText size={23} className="text-[var(--accent)]" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-[var(--text)]">
                          {document.title}
                        </h3>

                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${getStatusStyle(status)}`}
                        >
                          {status}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {document.type} · {document.documentNumber}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
                        {document.issueDate && (
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays size={13} />
                            Issued: {document.issueDate}
                          </span>
                        )}

                        {document.expiryDate && (
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays size={13} />
                            Expires: {document.expiryDate}
                          </span>
                        )}
                      </div>

                      {document.documentUrl && (
                        <a
                          href={document.documentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
                        >
                          View Document
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(document)}
                      className="rounded-lg border border-[var(--border)] p-2.5 text-[var(--muted)] transition hover:text-[var(--text)]"
                      title="Edit document"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(document.id)}
                      className="rounded-lg border border-[var(--border)] p-2.5 text-red-500 transition hover:bg-red-500/10"
                      title="Delete document"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
              <div>
                <h2 className="font-bold text-[var(--text)]">
                  {editingId
                    ? "Edit Business Document"
                    : "Add Business Document"}
                </h2>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Enter your showroom document information.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--surface-secondary)]"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                  Document Title *
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(event) =>
                    setForm({ ...form, title: event.target.value })
                  }
                  placeholder="e.g. Updated Trade License"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                    Document Type *
                  </label>
                  <select
                    value={form.type}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        type: event.target.value as DocumentType,
                      })
                    }
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  >
                    {documentTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                    Document Number *
                  </label>
                  <input
                    required
                    value={form.documentNumber}
                    onChange={(event) =>
                      setForm({ ...form, documentNumber: event.target.value })
                    }
                    placeholder="Enter document number"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                    Issue Date
                  </label>
                  <input
                    type="date"
                    value={form.issueDate}
                    onChange={(event) =>
                      setForm({ ...form, issueDate: event.target.value })
                    }
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={form.expiryDate}
                    onChange={(event) =>
                      setForm({ ...form, expiryDate: event.target.value })
                    }
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                  Document URL
                </label>
                <input
                  type="url"
                  value={form.documentUrl}
                  onChange={(event) =>
                    setForm({ ...form, documentUrl: event.target.value })
                  }
                  placeholder="https://example.com/document.pdf"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Add a link to your online document. File upload requires
                  backend integration.
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)]"
                >
                  {editingId ? "Save Changes" : "Add Document"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Demo Notice */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
        <p className="text-xs leading-6 text-[var(--muted)]">
          <strong className="text-[var(--text)]">Demo Notice:</strong> Documents
          are currently saved in this browser's local storage for the logged-in
          showroom. They are not uploaded to a server or officially verified by
          AutoNest. Real document upload and verification will require backend
          integration.
        </p>
      </div>
    </div>
  );
};

export default BusinessDocumentsPage;
