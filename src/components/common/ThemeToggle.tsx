import { Monitor, Moon, Sun } from "lucide-react";
import { useThemeStore } from "../../store/themeStore";

function ThemeToggle() {
  const themeMode = useThemeStore((state) => state.themeMode);
  const setThemeMode = useThemeStore((state) => state.setThemeMode);

  const themes = [
    { value: "light" as const, label: "Light", icon: Sun },
    { value: "dark" as const, label: "Dark", icon: Moon },
    { value: "system" as const, label: "System", icon: Monitor },
  ];

  return (
    <div
      className="flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1"
      aria-label="Select theme"
    >
      {themes.map(({ value, label, icon: Icon }) => {
        const active = themeMode === value;

        return (
          <button
            key={value}
            type="button"
            onClick={() => setThemeMode(value)}
            aria-label={`${label} theme`}
            aria-pressed={active}
            title={`${label} theme`}
            className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
              active
                ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "text-[var(--muted)] hover:bg-[var(--hover)] hover:text-[var(--text)]"
            }`}
          >
            <Icon size={17} />
          </button>
        );
      })}
    </div>
  );
}

export default ThemeToggle;
