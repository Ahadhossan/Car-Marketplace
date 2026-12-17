import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Monitor, Moon, Sun } from "lucide-react";
import { useThemeStore } from "../../store/themeStore";
import { useLanguage } from "../../i18n/LanguageContext";

function ThemeToggle() {
  const themeMode = useThemeStore((state) => state.themeMode);
  const setThemeMode = useThemeStore((state) => state.setThemeMode);
  const { language } = useLanguage();

  const isBangla = language === "bn";

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const themes = [
    {
      value: "light" as const,
      label: isBangla ? "লাইট" : "Light",
      icon: Sun,
    },
    {
      value: "dark" as const,
      label: isBangla ? "ডার্ক" : "Dark",
      icon: Moon,
    },
    {
      value: "system" as const,
      label: isBangla ? "সিস্টেম" : "System",
      icon: Monitor,
    },
  ];

  const selectedTheme =
    themes.find((theme) => theme.value === themeMode) ?? themes[2];

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div ref={dropdownRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label={isBangla ? "থিম নির্বাচন করুন" : "Select theme"}
        aria-expanded={isOpen}
        aria-haspopup="true"
        title={isBangla ? "থিম পরিবর্তন" : "Change theme"}
        className="flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--text)] transition hover:border-[var(--accent)]/50 hover:bg-[var(--surface-secondary)]"
      >
        <selectedTheme.icon size={18} />

        <span className="hidden text-xs font-semibold sm:inline">
          {isBangla ? "থিম" : "Theme"}
        </span>

        <ChevronDown
          size={15}
          className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full z-[80] mt-2 w-44 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-2xl">
          <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
            {isBangla ? "থিম নির্বাচন" : "Choose Theme"}
          </p>

          {themes.map(({ value, label, icon: Icon }) => {
            const active = themeMode === value;

            return (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setThemeMode(value);
                  setIsOpen(false);
                }}
                aria-pressed={active}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-[var(--accent)]/10 text-[var(--accent)]"
                    : "text-[var(--text)] hover:bg-[var(--surface-secondary)]"
                }`}
              >
                <Icon size={17} />

                <span className="flex-1 text-left">{label}</span>

                {active && <Check size={16} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ThemeToggle;
