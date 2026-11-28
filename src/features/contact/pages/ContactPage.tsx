import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CarFront,
  CheckCircle2,
  Clock3,
  Headphones,
  Mail,
  MessageSquare,
  Send,
  ShieldCheck,
  Store,
} from "lucide-react";
import toast from "react-hot-toast";

interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

const initialForm: ContactFormData = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

const contactOptions = [
  {
    icon: Headphones,
    title: "Customer Support",
    description: "Need help navigating AutoNest or finding your dream car?",
    label: "General Assistance",
  },
  {
    icon: Store,
    title: "Dealer Partnership",
    description: "Interested in listing your showroom or new car inventory?",
    label: "Business Enquiries",
  },
  {
    icon: CarFront,
    title: "Marketplace Support",
    description: "Questions about buying, selling, or car listings?",
    label: "Buying & Selling",
  },
];

const faqs = [
  {
    question: "How can I list my used car?",
    answer:
      "Select Post Your Car from the website. You will be guided through the customer login and car listing process.",
  },
  {
    question: "How can my showroom join AutoNest?",
    answer:
      "Use the Dealer Registration option to begin the showroom registration process.",
  },
  {
    question: "Can I book a new car online?",
    answer:
      "Yes. Available new car listings include a booking option. Online booking in this demo is for frontend demonstration only.",
  },
  {
    question: "How can I get help with a car listing?",
    answer:
      "Send us a message using the contact form with the relevant subject and details.",
  },
];

export default function ContactPage() {
  const [form, setForm] = useState<ContactFormData>(initialForm);
  const [errors, setErrors] = useState<
    Partial<Record<keyof ContactFormData, string>>
  >({});
  const [submitted, setSubmitted] = useState(false);

  const updateField = (field: keyof ContactFormData, value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: "" }));
    setSubmitted(false);
  };

  const validateForm = () => {
    const nextErrors: typeof errors = {};

    if (!form.name.trim()) {
      nextErrors.name = "Please enter your name.";
    }

    if (!form.email.trim()) {
      nextErrors.email = "Please enter your email.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (
      form.phone.trim() &&
      !/^(\+8801|01)[3-9]\d{8}$/.test(form.phone.trim())
    ) {
      nextErrors.phone = "Please enter a valid Bangladesh phone number.";
    }

    if (!form.subject) {
      nextErrors.subject = "Please select a subject.";
    }

    if (!form.message.trim()) {
      nextErrors.message = "Please enter your message.";
    } else if (form.message.trim().length < 10) {
      nextErrors.message = "Message must be at least 10 characters.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validateForm()) return;

    // Frontend demo only. No message is sent to a server.
    setSubmitted(true);
    setForm(initialForm);
    toast.success("Message submitted successfully in demo mode!");
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]";

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--text)]">
      {/* Hero */}
      <section className="relative isolate overflow-hidden border-b border-[var(--border)]">
        <div className="absolute inset-0 -z-10">
          <img
            src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=2000&q=85"
            alt="Luxury car"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/75" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/30" />
        </div>

        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur">
              <MessageSquare size={15} />
              We're Here to Help
            </span>

            <h1 className="mt-7 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Let's Start a
              <span className="block text-[var(--accent)]">Conversation.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-white/75 sm:text-lg">
              Have a question about buying, selling, or joining AutoNest? We'd
              love to hear from you. Send us a message and let us know how we
              can help.
            </p>

            <a
              href="#contact-form"
              className="mt-9 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3.5 font-semibold text-[var(--accent-foreground)] transition hover:brightness-95"
            >
              Contact Our Team
              <ArrowRight size={18} />
            </a>
          </div>
        </div>
      </section>

      {/* Contact Options */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
            Get In Touch
          </span>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
            How Can We Help You?
          </h2>
          <p className="mt-4 leading-7 text-[var(--muted)]">
            Choose the type of assistance you're looking for.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {contactOptions.map((option) => {
            const Icon = option.icon;

            return (
              <div
                key={option.title}
                className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-7 transition duration-300 hover:-translate-y-1 hover:border-[var(--accent)]"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface-secondary)] text-[var(--accent)]">
                  <Icon size={27} />
                </div>

                <h3 className="mt-6 text-xl font-bold">{option.title}</h3>

                <p className="mt-3 min-h-14 text-sm leading-7 text-[var(--muted)]">
                  {option.description}
                </p>

                <div className="mt-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                  <CheckCircle2 size={15} />
                  {option.label}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact Form */}
      <section
        id="contact-form"
        className="border-y border-[var(--border)] bg-[var(--surface)]"
      >
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20 lg:py-24">
          <div>
            <span className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
              Send Us a Message
            </span>

            <h2 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
              We'd Love to
              <span className="block text-[var(--accent)]">Hear From You.</span>
            </h2>

            <p className="mt-5 leading-8 text-[var(--muted)]">
              Whether you're a car buyer, seller, or dealer, our contact form is
              ready for your questions and feedback.
            </p>

            <div className="mt-9 space-y-5">
              <div className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--accent)]">
                  <Mail size={20} />
                </div>
                <div>
                  <h3 className="font-semibold">General Enquiries</h3>
                  <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                    Use the form to send your questions to AutoNest.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--accent)]">
                  <Clock3 size={20} />
                </div>
                <div>
                  <h3 className="font-semibold">Quick & Easy</h3>
                  <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                    Provide the details of your enquiry in one place.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--accent)]">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h3 className="font-semibold">Your Experience Matters</h3>
                  <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                    We're building a better car marketplace experience.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6 sm:p-8">
            {submitted && (
              <div className="mb-6 flex items-start gap-3 rounded-xl border border-[var(--accent)]/30 bg-[var(--surface-secondary)] p-4">
                <CheckCircle2
                  size={21}
                  className="mt-0.5 shrink-0 text-[var(--accent)]"
                />
                <div>
                  <p className="font-semibold">Thank you for reaching out!</p>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Your demo submission was successful. No message was sent to
                    a server.
                  </p>
                </div>
              </div>
            )}

            <h3 className="text-2xl font-bold">Send a Message</h3>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Fill out the form below.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) =>
                      updateField("name", event.target.value)
                    }
                    placeholder="Enter your name"
                    className={inputClass}
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-red-500">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) =>
                      updateField("email", event.target.value)
                    }
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-red-500">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Phone Number
                  <span className="ml-1 text-[var(--muted)]">(Optional)</span>
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(event) => updateField("phone", event.target.value)}
                  placeholder="01XXXXXXXXX"
                  className={inputClass}
                />
                {errors.phone && (
                  <p className="mt-1.5 text-xs text-red-500">{errors.phone}</p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Subject *
                </label>
                <select
                  value={form.subject}
                  onChange={(event) =>
                    updateField("subject", event.target.value)
                  }
                  className={inputClass}
                >
                  <option value="">Select a subject</option>
                  <option value="Buying a Car">Buying a Car</option>
                  <option value="Selling a Car">Selling a Car</option>
                  <option value="Dealer Registration">
                    Dealer Registration
                  </option>
                  <option value="Car Listing">Car Listing</option>
                  <option value="Booking Enquiry">Booking Enquiry</option>
                  <option value="Technical Support">Technical Support</option>
                  <option value="Other">Other</option>
                </select>
                {errors.subject && (
                  <p className="mt-1.5 text-xs text-red-500">
                    {errors.subject}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Your Message *
                </label>
                <textarea
                  rows={5}
                  value={form.message}
                  onChange={(event) =>
                    updateField("message", event.target.value)
                  }
                  placeholder="Tell us how we can help..."
                  className={`${inputClass} resize-y`}
                />
                {errors.message && (
                  <p className="mt-1.5 text-xs text-red-500">
                    {errors.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3.5 font-semibold text-[var(--accent-foreground)] transition hover:brightness-95"
              >
                Send Message
                <Send size={17} />
              </button>

              <p className="text-center text-xs leading-5 text-[var(--muted)]">
                Demo form only. Message delivery will require backend or email
                integration.
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="text-center">
          <span className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
            Need More Help?
          </span>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
            Frequently Asked Questions
          </h2>
          <p className="mt-4 text-[var(--muted)]">
            Find quick answers to common questions about AutoNest.
          </p>
        </div>

        <div className="mt-10 space-y-4">
          {faqs.map((faq, index) => (
            <details
              key={faq.question}
              className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                <span className="flex items-start gap-3">
                  <span className="text-sm font-bold text-[var(--accent)]">
                    0{index + 1}
                  </span>
                  {faq.question}
                </span>
                <span className="text-xl text-[var(--accent)] transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-4 border-t border-[var(--border)] pt-4 text-sm leading-7 text-[var(--muted)]">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="px-5 pb-16 sm:px-8 lg:pb-24">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-[var(--surface-secondary)] px-6 py-12 text-center sm:px-12 lg:py-16">
          <h2 className="text-3xl font-bold sm:text-4xl">
            Ready to Find Your Dream Car?
          </h2>
          <p className="mx-auto mt-4 max-w-xl leading-7 text-[var(--muted)]">
            Explore our marketplace and discover cars that match your lifestyle
            and budget.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/new-cars"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3.5 font-semibold text-[var(--accent-foreground)] transition hover:brightness-95"
            >
              Explore New Cars
              <ArrowRight size={17} />
            </Link>

            <Link
              to="/cars"
              className="rounded-xl border border-[var(--border)] px-6 py-3.5 font-semibold transition hover:bg-[var(--surface)]"
            >
              Browse Used Cars
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
