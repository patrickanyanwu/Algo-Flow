import { BsMoonStars, BsSun } from "react-icons/bs";
import { useTheme } from "../hooks/useTheme";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const nextTheme = resolvedTheme === "dark" ? "light" : "dark";
  const label =
    nextTheme === "dark" ? "Switch to dark theme" : "Switch to light theme";

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => setTheme(nextTheme)}
      className="inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center justify-self-start rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] text-[rgb(var(--color-muted))] transition hover:bg-[rgb(var(--color-surface-raised))] hover:text-[rgb(var(--color-text))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/35"
    >
      {resolvedTheme === "dark" ? (
        <BsSun className="h-4 w-4" />
      ) : (
        <BsMoonStars className="h-4 w-4" />
      )}
    </button>
  );
}
