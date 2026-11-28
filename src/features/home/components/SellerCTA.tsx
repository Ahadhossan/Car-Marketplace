import { ArrowRight, CarFront, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";

function SellerCTA() {
  return (
    <section className="px-5 py-20 lg:px-8">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-[#191D20] px-7 py-14 md:px-14 lg:py-20">
        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-[#B7F36B]/10 blur-[100px]" />

        <div className="relative grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#B7F36B]">
              Become a seller
            </span>

            <h2 className="mt-4 font-heading text-3xl font-extrabold leading-tight text-white md:text-5xl">
              Ready to Sell Your Car?
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-7 text-gray-400">
              Connect with potential buyers and showcase your vehicle on
              AutoNest. Your next buyer could be just a few clicks away.
            </p>

            <ul className="mt-7 space-y-3 text-sm text-gray-300">
              {[
                "Create your vehicle listing",
                "Showcase your car details and photos",
                "Connect with interested buyers",
              ].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <CheckCircle2 size={18} className="text-[#B7F36B]" />
                  {item}
                </li>
              ))}
            </ul>

            <Link
              to="/sell-car"
              className="mt-9 inline-flex items-center gap-2 rounded-xl bg-[#B7F36B] px-6 py-4 text-sm font-bold text-[#101214] transition hover:bg-[#a4df59]"
            >
              Post Your Car
              <ArrowRight size={18} />
            </Link>
          </div>

          <div className="flex min-h-64 items-center justify-center">
            <div className="flex h-64 w-64 items-center justify-center rounded-full border border-[#B7F36B]/20 bg-[#B7F36B]/5 md:h-80 md:w-80">
              <div className="flex h-48 w-48 items-center justify-center rounded-full border border-[#B7F36B]/20 bg-[#B7F36B]/10 md:h-64 md:w-64">
                <CarFront
                  size={130}
                  strokeWidth={1}
                  className="text-[#B7F36B] md:h-40 md:w-40"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default SellerCTA;
