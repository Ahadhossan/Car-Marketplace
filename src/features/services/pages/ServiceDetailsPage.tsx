import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  Bike,
  CalendarCheck,
  Clock3,
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  ShieldCheck,
  Star,
  Wrench,
  CheckCircle2,
  XCircle,
  Globe,
} from "lucide-react";

import useServiceStore from "../store/serviceStore";
import useServiceProviderStore from "../store/serviceProviderStore";
import { useLanguage } from "../../../i18n/useLanguage";

const formatPrice = (price?: number) => {
  if (typeof price !== "number") return "Price on request";
  return `৳${price.toLocaleString("en-BD")}`;
};

function ServiceDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const { language } = useLanguage();
  const isBangla = language === "bn";

  const services = useServiceStore((state) => state.services);
  const deletedServices = useServiceStore((state) => state.deletedServices);

  const providers = useServiceProviderStore((state) => state.providers);
  const deletedProviders = useServiceProviderStore(
    (state) => state.deletedProviders,
  );

  const service = useMemo(() => {
    const deletedIds = new Set(deletedServices.map((item) => item.id));

    return services.find(
      (item) =>
        item.slug === slug &&
        !deletedIds.has(item.id) &&
        item.active &&
        item.listingStatus === "active" &&
        item.availability !== "temporarily-unavailable",
    );
  }, [services, deletedServices, slug]);

  const provider = useMemo(() => {
    if (!service) return undefined;

    const deletedIds = new Set(deletedProviders.map((item) => item.id));

    return providers.find(
      (item) =>
        item.id === service.providerId &&
        !deletedIds.has(item.id) &&
        item.status === "active" &&
        item.verificationStatus === "approved" &&
        item.verified === true,
    );
  }, [providers, deletedProviders, service]);

  const text = {
    back: isBangla ? "সার্ভিসে ফিরে যান" : "Back to Services",
    notFound: isBangla ? "সার্ভিস পাওয়া যায়নি" : "Service Not Found",
    notFoundDescription: isBangla
      ? "সার্ভিসটি সরানো হয়েছে, বন্ধ রয়েছে অথবা বর্তমানে পাওয়া যাচ্ছে না।"
      : "This service may have been removed, deactivated or is currently unavailable.",
    home: isBangla ? "সার্ভিস হোম" : "Services Home",
    verified: isBangla ? "যাচাইকৃত প্রতিষ্ঠান" : "Verified Provider",
    about: isBangla ? "সার্ভিস সম্পর্কে" : "About This Service",
    features: isBangla ? "সার্ভিসের বৈশিষ্ট্য" : "Service Features",
    included: isBangla ? "যা অন্তর্ভুক্ত" : "What's Included",
    excluded: isBangla ? "যা অন্তর্ভুক্ত নয়" : "What's Not Included",
    provider: isBangla ? "সার্ভিস প্রদানকারী" : "Service Provider",
    providerProfile: isBangla ? "প্রোফাইল দেখুন" : "View Provider Profile",
    pricing: isBangla ? "সার্ভিস মূল্য" : "Service Pricing",
    starting: isBangla ? "শুরুর মূল্য" : "Starting Price",
    fixed: isBangla ? "নির্ধারিত মূল্য" : "Fixed Price",
    negotiable: isBangla ? "আলোচনা সাপেক্ষে" : "Negotiable",
    quote: isBangla ? "মূল্য জানতে যোগাযোগ করুন" : "Request a Quote",
    duration: isBangla ? "আনুমানিক সময়" : "Estimated Duration",
    warranty: isBangla ? "ওয়ারেন্টি" : "Warranty",
    warrantyAvailable: isBangla ? "ওয়ারেন্টি রয়েছে" : "Warranty Available",
    noWarranty: isBangla ? "ওয়ারেন্টি নেই" : "No Warranty",
    location: isBangla ? "সার্ভিস লোকেশন" : "Service Location",
    providerLocation: isBangla
      ? "প্রতিষ্ঠানের লোকেশনে"
      : "At Provider Location",
    homeService: isBangla ? "হোম সার্ভিস" : "Home Service",
    emergency: isBangla ? "জরুরি সার্ভিস" : "Emergency Service",
    serviceAreas: isBangla ? "সার্ভিস এরিয়া" : "Service Areas",
    contact: isBangla ? "যোগাযোগ করুন" : "Contact Provider",
    phone: isBangla ? "ফোন করুন" : "Call Provider",
    whatsapp: isBangla ? "WhatsApp করুন" : "WhatsApp",
    email: isBangla ? "ইমেইল করুন" : "Send Email",
    address: isBangla ? "ঠিকানা" : "Address",
    rating: isBangla ? "রেটিং" : "Rating",
    bookings: isBangla ? "মোট বুকিং" : "Total Bookings",
    available: isBangla ? "সার্ভিস চালু আছে" : "Service Available",
    unavailable: isBangla ? "সাময়িকভাবে বন্ধ" : "Temporarily Unavailable",
    noContact: isBangla
      ? "যোগাযোগের তথ্য বর্তমানে প্রকাশ করা হয়নি।"
      : "Contact information is not publicly available.",
    noDescription: isBangla
      ? "এই সার্ভিসের বিস্তারিত বিবরণ দেওয়া হয়নি।"
      : "No detailed description is available for this service.",
    noFeatures: isBangla
      ? "কোনো বৈশিষ্ট্য উল্লেখ করা হয়নি।"
      : "No features have been specified.",
  };

  if (!service || !provider) {
    return (
      <main className="min-h-screen bg-[var(--background)] px-4 py-16 text-[var(--text)]">
        <div className="mx-auto max-w-2xl rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <Wrench size={48} className="mx-auto mb-4 text-[var(--muted)]" />
          <h1 className="text-2xl font-bold">{text.notFound}</h1>
          <p className="mt-3 text-sm text-[var(--muted)]">
            {text.notFoundDescription}
          </p>
          <Link
            to="/services"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-black"
          >
            <ArrowLeft size={17} />
            {text.home}
          </Link>
        </div>
      </main>
    );
  }

  const phoneVisible = provider.contactPrivacy?.showPhone === true;
  const whatsappVisible = provider.contactPrivacy?.showWhatsApp === true;
  const emailVisible = provider.contactPrivacy?.showEmail === true;

  const phoneNumber = provider.phone?.replace(/[^\d+]/g, "") ?? "";
  const whatsappNumber = provider.whatsapp?.replace(/\D/g, "") ?? "";

  const priceLabel =
    service.priceType === "quote-required"
      ? text.quote
      : service.priceType === "negotiable"
        ? text.negotiable
        : service.priceType === "starting-from"
          ? formatPrice(service.price)
          : formatPrice(service.price);

  const rating = service.averageRating ?? provider.averageRating;

  const gallery = service.images?.filter(Boolean) ?? [];
  const features = service.features ?? [];
  const includedItems = service.includedItems ?? [];
  const excludedItems = service.excludedItems ?? [];
  const serviceAreas = service.serviceAreas ?? [];

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--text)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/services"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--text)]"
        >
          <ArrowLeft size={17} />
          {text.back}
        </Link>

        {/* Service Header */}
        <header className="mb-7">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {provider.verified && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text)]">
                <BadgeCheck size={15} className="text-[var(--accent)]" />
                {text.verified}
              </span>
            )}

            <span className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)]">
              {service.availability === "available"
                ? text.available
                : text.unavailable}
            </span>
          </div>

          <h1 className="text-2xl font-extrabold sm:text-3xl lg:text-4xl">
            {service.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-[var(--muted)]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={16} />
              {provider.location.area ? `${provider.location.area}, ` : ""}
              {provider.location.district}
            </span>

            <span className="inline-flex items-center gap-1.5">
              <Star size={16} className="fill-amber-400 text-amber-400" />
              {typeof rating === "number" ? rating.toFixed(1) : "0.0"}
            </span>
          </div>
        </header>

        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_350px]">
          <div className="min-w-0 space-y-7">
            {/* Image Gallery */}
            <section>
              {gallery.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {gallery.map((image, index) => (
                    <div
                      key={`${image}-${index}`}
                      className={`overflow-hidden rounded-2xl bg-[var(--surface-secondary)] ${
                        index === 0 ? "sm:col-span-2" : ""
                      }`}
                    >
                      <img
                        src={image}
                        alt={`${service.title} ${index + 1}`}
                        className={`w-full object-cover ${
                          index === 0 ? "max-h-[440px]" : "h-52"
                        }`}
                        loading={index === 0 ? "eager" : "lazy"}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex h-64 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)]">
                  <Wrench size={58} className="text-[var(--muted)]" />
                </div>
              )}
            </section>

            {/* About */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <h2 className="text-xl font-bold">{text.about}</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[var(--muted)]">
                {service.description || text.noDescription}
              </p>
            </section>

            {/* Features */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <h2 className="text-xl font-bold">{text.features}</h2>

              {features.length > 0 ? (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {features.map((feature, index) => (
                    <div
                      key={`${feature}-${index}`}
                      className="flex items-start gap-2 text-sm"
                    >
                      <CheckCircle2
                        size={17}
                        className="mt-0.5 shrink-0 text-[var(--accent)]"
                      />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-[var(--muted)]">
                  {text.noFeatures}
                </p>
              )}
            </section>

            {/* Included / Excluded */}
            {(includedItems.length > 0 || excludedItems.length > 0) && (
              <section className="grid gap-5 sm:grid-cols-2">
                {includedItems.length > 0 && (
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                    <h2 className="font-bold">{text.included}</h2>
                    <ul className="mt-4 space-y-3">
                      {includedItems.map((item, index) => (
                        <li
                          key={`${item}-${index}`}
                          className="flex items-start gap-2 text-sm"
                        >
                          <CheckCircle2
                            size={16}
                            className="mt-0.5 shrink-0 text-[var(--accent)]"
                          />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {excludedItems.length > 0 && (
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                    <h2 className="font-bold">{text.excluded}</h2>
                    <ul className="mt-4 space-y-3">
                      {excludedItems.map((item, index) => (
                        <li
                          key={`${item}-${index}`}
                          className="flex items-start gap-2 text-sm"
                        >
                          <XCircle
                            size={16}
                            className="mt-0.5 shrink-0 text-[var(--muted)]"
                          />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}

            {/* Service Location */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <h2 className="text-xl font-bold">{text.location}</h2>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {service.serviceAtProviderLocation && (
                  <div className="flex items-center gap-3 rounded-xl bg-[var(--surface-secondary)] p-4">
                    <MapPin size={20} className="text-[var(--accent)]" />
                    <span className="text-sm font-medium">
                      {text.providerLocation}
                    </span>
                  </div>
                )}

                {service.homeServiceAvailable && (
                  <div className="flex items-center gap-3 rounded-xl bg-[var(--surface-secondary)] p-4">
                    <Bike size={20} className="text-[var(--accent)]" />
                    <span className="text-sm font-medium">
                      {text.homeService}
                    </span>
                  </div>
                )}

                {service.emergencyServiceAvailable && (
                  <div className="flex items-center gap-3 rounded-xl bg-[var(--surface-secondary)] p-4">
                    <ShieldCheck size={20} className="text-[var(--accent)]" />
                    <span className="text-sm font-medium">
                      {text.emergency}
                    </span>
                  </div>
                )}
              </div>

              {serviceAreas.length > 0 && (
                <div className="mt-5">
                  <h3 className="text-sm font-bold">{text.serviceAreas}</h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {serviceAreas.map((area, index) => (
                      <span
                        key={`${area}-${index}`}
                        className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--muted)]"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Sidebar */}
          <aside className="min-w-0 space-y-5">
            {/* Pricing */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <h2 className="text-lg font-bold">{text.pricing}</h2>

              <p className="mt-3 text-xs text-[var(--muted)]">
                {service.priceType === "starting-from"
                  ? text.starting
                  : service.priceType === "fixed"
                    ? text.fixed
                    : text.pricing}
              </p>

              <p className="mt-1 text-2xl font-extrabold text-[var(--text)]">
                {priceLabel}
              </p>

              {typeof service.originalPrice === "number" &&
                service.originalPrice > (service.price ?? 0) && (
                  <p className="mt-1 text-sm text-[var(--muted)] line-through">
                    {formatPrice(service.originalPrice)}
                  </p>
                )}

              {service.estimatedDuration && (
                <div className="mt-5 flex items-center gap-2 border-t border-[var(--border)] pt-4 text-sm text-[var(--muted)]">
                  <Clock3 size={17} />
                  <span>
                    {text.duration}: {service.estimatedDuration}{" "}
                    {service.durationUnit ?? ""}
                  </span>
                </div>
              )}

              <div className="mt-4 flex items-center gap-2 text-sm text-[var(--muted)]">
                {service.warrantyAvailable ? (
                  <>
                    <ShieldCheck size={17} className="text-[var(--accent)]" />
                    <span>
                      {text.warrantyAvailable}
                      {service.warrantyDuration
                        ? ` (${service.warrantyDuration})`
                        : ""}
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle size={17} />
                    <span>{text.noWarranty}</span>
                  </>
                )}
              </div>

              {service.warrantyDescription && (
                <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
                  {service.warrantyDescription}
                </p>
              )}
            </section>

            {/* Provider */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <h2 className="text-lg font-bold">{text.provider}</h2>

              <div className="mt-4 flex items-center gap-3">
                {provider.logo ? (
                  <img
                    src={provider.logo}
                    alt={provider.businessName}
                    className="h-14 w-14 rounded-xl border border-[var(--border)] object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[var(--surface-secondary)]">
                    <Wrench size={25} className="text-[var(--muted)]" />
                  </div>
                )}

                <div className="min-w-0">
                  <h3 className="font-bold">{provider.businessName}</h3>
                  {provider.verified && (
                    <span className="mt-1 inline-flex items-center gap-1 text-xs text-[var(--accent)]">
                      <BadgeCheck size={14} />
                      {text.verified}
                    </span>
                  )}
                </div>
              </div>

              {provider.description && (
                <p className="mt-4 line-clamp-4 text-sm leading-6 text-[var(--muted)]">
                  {provider.description}
                </p>
              )}

              <Link
                to={`/services/provider/${provider.slug}`}
                className="mt-4 flex w-full items-center justify-center rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-bold transition hover:bg-[var(--surface-secondary)]"
              >
                {text.providerProfile}
              </Link>

              <div className="mt-5 space-y-3 border-t border-[var(--border)] pt-4">
                <h3 className="font-bold">{text.contact}</h3>

                {phoneVisible && phoneNumber && (
                  <a
                    href={`tel:${phoneNumber}`}
                    className="flex items-center gap-3 rounded-xl bg-[var(--surface-secondary)] p-3 text-sm font-semibold transition hover:opacity-80"
                  >
                    <Phone size={18} />
                    {text.phone}
                  </a>
                )}

                {whatsappVisible && whatsappNumber && (
                  <a
                    href={`https://wa.me/${whatsappNumber}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-xl bg-[var(--surface-secondary)] p-3 text-sm font-semibold transition hover:opacity-80"
                  >
                    <MessageCircle size={18} />
                    {text.whatsapp}
                  </a>
                )}

                {emailVisible && provider.email && (
                  <a
                    href={`mailto:${provider.email}`}
                    className="flex items-center gap-3 rounded-xl bg-[var(--surface-secondary)] p-3 text-sm font-semibold transition hover:opacity-80"
                  >
                    <Mail size={18} />
                    {text.email}
                  </a>
                )}

                {!(
                  (phoneVisible && phoneNumber) ||
                  (whatsappVisible && whatsappNumber) ||
                  (emailVisible && provider.email)
                ) && (
                  <p className="text-sm leading-6 text-[var(--muted)]">
                    {text.noContact}
                  </p>
                )}
              </div>

              <div className="mt-5 space-y-3 border-t border-[var(--border)] pt-4 text-sm text-[var(--muted)]">
                <div className="flex items-start gap-2">
                  <MapPin size={17} className="mt-0.5 shrink-0" />
                  <span>
                    {provider.location.address
                      ? provider.location.address
                      : [
                          provider.location.area,
                          provider.location.city,
                          provider.location.district,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                  </span>
                </div>

                {provider.socialLinks?.website && (
                  <a
                    href={provider.socialLinks.website}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 break-all hover:text-[var(--text)]"
                  >
                    <Globe size={16} className="shrink-0" />
                    {provider.socialLinks.website}
                  </a>
                )}
              </div>
            </section>

            {/* Service Statistics */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <h2 className="font-bold">
                {isBangla ? "সার্ভিস তথ্য" : "Service Information"}
              </h2>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[var(--surface-secondary)] p-3">
                  <Star
                    size={18}
                    className="mb-2 fill-amber-400 text-amber-400"
                  />
                  <p className="text-lg font-bold">
                    {typeof rating === "number" ? rating.toFixed(1) : "0.0"}
                  </p>
                  <p className="text-xs text-[var(--muted)]">{text.rating}</p>
                </div>

                <div className="rounded-xl bg-[var(--surface-secondary)] p-3">
                  <CalendarCheck
                    size={18}
                    className="mb-2 text-[var(--accent)]"
                  />
                  <p className="text-lg font-bold">
                    {service.totalBookings ?? 0}
                  </p>
                  <p className="text-xs text-[var(--muted)]">{text.bookings}</p>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default ServiceDetailsPage;
