import { Link } from "react-router-dom";
import { CarFront } from "lucide-react";

const quickLinks = [
  { label: "Home", path: "/" },
  { label: "New Cars", path: "/new-cars" },
  { label: "Used Cars", path: "/cars" },
  { label: "Dealers", path: "/dealers" },
  { label: "Post Your Car", path: "/sell-car" },
];

const supportLinks = [
  { label: "About Us", path: "/about" },
  { label: "Contact Us", path: "/contact" },
  { label: "Dealer Registration", path: "/dealer/register" },
  { label: "Dealer Login", path: "/dealer/login" },
];

function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {/* Brand */}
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
            {[
              { icon: CarFront, label: "Facebook" },
              { icon: CarFront, label: "Instagram" },
              { icon: CarFront, label: "LinkedIn" },
            ].map(({ icon: Icon, label }) => (
              <a
                key={label}
                href="#"
                aria-label={label}
                onClick={(event) => event.preventDefault()}
                className="rounded-lg border border-[var(--border)] p-2.5 text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Icon size={18} />
              </a>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="mb-5 font-bold text-[var(--text)]">
            Explore AutoNest
          </h3>

          <div className="flex flex-col gap-3 text-sm text-[var(--muted)]">
            {quickLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="transition hover:translate-x-1 hover:text-[var(--accent)]"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Support */}
        <div>
          <h3 className="mb-5 font-bold text-[var(--text)]">
            Information & Support
          </h3>

          <div className="flex flex-col gap-3 text-sm text-[var(--muted)]">
            {supportLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="transition hover:translate-x-1 hover:text-[var(--accent)]"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <Link
            to="/contact"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent)] hover:opacity-80"
          >
            <CarFront size={16} />
            Get in Touch
          </Link>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-[var(--border)] px-5 py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center text-xs text-[var(--muted)] sm:flex-row">
          <p>© {new Date().getFullYear()} AutoNest. All rights reserved.</p>

          <p>Find Your Dream Car, Drive Your Future.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
