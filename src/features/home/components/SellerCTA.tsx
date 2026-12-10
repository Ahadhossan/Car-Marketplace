import {
  ArrowRight,
  CarFront,
  CheckCircle2,
  Camera,
  Users,
  BadgeCheck,
} from "lucide-react";
import { Link } from "react-router-dom";

const sellerBenefits = [
  {
    icon: Camera,
    title: "Showcase Your Car",
    description: "Add vehicle details and photos to your listing.",
  },
  {
    icon: Users,
    title: "Reach Potential Buyers",
    description: "Make your vehicle discoverable to interested buyers.",
  },
  {
    icon: BadgeCheck,
    title: "Manage Your Listing",
    description: "Keep your vehicle information up to date.",
  },
];

function SellerCTA() {
  return (
    <section
      className="px-5 py-20 lg:px-8"
      aria-labelledby="seller-cta-heading"
    >
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-white/5 bg-[#191D20] px-7 py-14 md:px-14 lg:py-20">
        {/* Background Effects */}
        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-[#B7F36B]/10 blur-[100px]" />

        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#B7F36B]/5 blur-[100px]" />

        <div className="relative grid items-center gap-12 lg:grid-cols-2">
          {/* Content */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#B7F36B]/20 bg-[#B7F36B]/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#B7F36B]">
              <CarFront size={15} />
              Become a Seller
            </span>

            <h2
              id="seller-cta-heading"
              className="mt-6 max-w-xl font-heading text-3xl font-extrabold leading-tight text-white md:text-5xl"
            >
              Ready to Sell Your <span className="text-[#B7F36B]">Car?</span>
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-7 text-gray-400 md:text-base">
              Connect with potential buyers and showcase your vehicle on
              AutoNest. Create your listing and take the next step toward
              finding your buyer.
            </p>

            {/* Benefits */}
            <ul className="mt-8 space-y-4">
              {[
                "Create your vehicle listing",
                "Showcase your car details and photos",
                "Connect with interested buyers",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 text-sm text-gray-300"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#B7F36B]/10">
                    <CheckCircle2 size={15} className="text-[#B7F36B]" />
                  </span>

                  {item}
                </li>
              ))}
            </ul>

            {/* CTA */}
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                to="/sell-car"
                className="group inline-flex items-center gap-3 rounded-xl bg-[#B7F36B] px-7 py-4 text-sm font-bold text-[#101214] shadow-lg shadow-[#B7F36B]/10 transition duration-300 hover:-translate-y-1 hover:bg-[#a4df59] hover:shadow-[#B7F36B]/20"
              >
                Post Your Car
                <ArrowRight
                  size={18}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>

              <span className="text-xs text-gray-500">
                For individual car sellers
              </span>
            </div>
          </div>

          {/* Visual */}
          <div className="relative flex min-h-72 items-center justify-center">
            <div className="absolute h-64 w-64 rounded-full bg-[#B7F36B]/5 blur-3xl md:h-80 md:w-80" />

            <div className="relative flex h-64 w-64 items-center justify-center rounded-full border border-[#B7F36B]/20 bg-[#B7F36B]/5 md:h-80 md:w-80">
              <div className="flex h-48 w-48 items-center justify-center rounded-full border border-[#B7F36B]/20 bg-[#B7F36B]/10 md:h-64 md:w-64">
                <CarFront
                  size={130}
                  strokeWidth={1}
                  className="text-[#B7F36B] md:h-40 md:w-40"
                />
              </div>

              {/* Decorative Benefit Cards */}
              <div className="absolute -left-3 top-8 rounded-xl border border-white/10 bg-[#22282B] p-3 shadow-xl md:-left-5">
                <Camera size={21} className="text-[#B7F36B]" />
              </div>

              <div className="absolute -right-3 bottom-10 rounded-xl border border-white/10 bg-[#22282B] p-3 shadow-xl md:-right-5">
                <BadgeCheck size={21} className="text-[#B7F36B]" />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Benefits */}
        <div className="relative mt-14 grid gap-6 border-t border-white/10 pt-8 sm:grid-cols-3">
          {sellerBenefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <div key={benefit.title} className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#B7F36B]/10">
                  <Icon size={19} className="text-[#B7F36B]" />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-white">
                    {benefit.title}
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-gray-400">
                    {benefit.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default SellerCTA;
