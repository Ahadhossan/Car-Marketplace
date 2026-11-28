import { Link } from "react-router-dom";
import { CarFront } from "lucide-react";

function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="lg:col-span-2">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]">
              <CarFront size={24} />
            </div>

            <span className="font-heading text-2xl font-extrabold text-[var(--text)]">
              Auto<span className="text-[var(--accent)]">Nest</span>
            </span>
          </Link>

          <p className="mt-4 max-w-sm text-sm leading-7 text-[var(--muted)]">
            Find Your Dream Car, Drive Your Future. Discover quality vehicles
            and connect with sellers across Bangladesh.
          </p>

          <div className="mt-5 flex gap-3">
            {[CarFront, CarFront, CarFront].map((Icon, index) => (
              <a
                key={index}
                href="#"
                aria-label="Social media"
                className="rounded-lg border border-[var(--border)] p-2.5 text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Icon size={18} />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-5 font-bold text-[var(--text)]">Quick Links</h3>

          <div className="flex flex-col gap-3 text-sm text-[var(--muted)]">
            <Link to="/" className="hover:text-[var(--accent)]">
              Home
            </Link>
            <Link to="/cars" className="hover:text-[var(--accent)]">
              Explore Cars
            </Link>
            <Link to="/sell-car" className="hover:text-[var(--accent)]">
              Sell Your Car
            </Link>
            <Link to="/about" className="hover:text-[var(--accent)]">
              About Us
            </Link>
          </div>
        </div>

        <div>
          <h3 className="mb-5 font-bold text-[var(--text)]">Support</h3>

          <div className="flex flex-col gap-3 text-sm text-[var(--muted)]">
            <Link to="/contact" className="hover:text-[var(--accent)]">
              Contact Us
            </Link>
            <a href="#" className="hover:text-[var(--accent)]">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-[var(--accent)]">
              Terms & Conditions
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--border)] px-5 py-5 text-center text-xs text-[var(--muted)]">
        © {new Date().getFullYear()} AutoNest. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
