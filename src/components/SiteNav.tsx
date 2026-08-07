import { NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  BsChatDots,
  BsDiagram3,
  BsGrid3X3Gap,
  BsHouse,
  BsJournalText,
} from "react-icons/bs";
import { FeedbackModal } from "./FeedbackModal";
import { SiteGuidesModal } from "./SiteGuidesModal";
import { ThemeToggle } from "./ThemeToggle";

const navItems = [
  { to: "/", label: "Home", icon: <BsHouse className="h-4 w-4" /> },
  {
    to: "/visualiser/grid",
    label: "Grid",
    icon: <BsGrid3X3Gap className="h-4 w-4" />,
  },
  {
    to: "/visualiser/graph",
    label: "Graph",
    icon: <BsDiagram3 className="h-4 w-4" />,
  },
];

export function SiteNav() {
  const [isGuidesOpen, setIsGuidesOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [showFeedbackSuccess, setShowFeedbackSuccess] = useState(false);

  useEffect(() => {
    if (!showFeedbackSuccess) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setShowFeedbackSuccess(false);
    }, 4000);

    return () => window.clearTimeout(timeoutId);
  }, [showFeedbackSuccess]);

  return (
    <header className="sticky top-0 z-40 border-b border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/90 px-3 py-2 text-[rgb(var(--color-text))] shadow-sm shadow-slate-950/5 backdrop-blur sm:px-4">
      <div className="mx-auto flex min-h-12 w-full max-w-7xl items-center justify-between gap-3">
        <NavLink
          to="/"
          className="inline-flex min-h-11 items-center gap-3 rounded-md focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/40"
        >
          <img
            src="/Allgoflow-logo.png"
            alt="AlgoFlow"
            className="h-9 w-9 rounded-md object-cover"
          />
          <span className="app-heading hidden text-base font-bold sm:inline">
            AlgoFlow
          </span>
        </NavLink>

        <nav
          aria-label="Primary navigation"
          className="flex min-w-0 items-center gap-1 rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] p-1"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                isActive
                  ? "inline-flex min-h-9 items-center justify-center gap-2 rounded-md bg-[rgb(var(--color-accent))] px-3 text-sm font-bold text-white"
                  : "inline-flex min-h-9 items-center justify-center gap-2 rounded-md px-3 text-sm font-bold text-[rgb(var(--color-muted))] transition hover:bg-[rgb(var(--color-surface))] hover:text-[rgb(var(--color-text))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/35"
              }
            >
              {item.icon}
              <span className="hidden sm:inline">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsGuidesOpen(true)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] px-3 text-sm font-bold text-[rgb(var(--color-muted))] transition hover:bg-[rgb(var(--color-surface-raised))] hover:text-[rgb(var(--color-text))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/35"
          >
            <BsJournalText className="h-4 w-4" />
            <span className="hidden md:inline">Guides</span>
          </button>
          <button
            type="button"
            onClick={() => setIsFeedbackOpen(true)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] px-3 text-sm font-bold text-[rgb(var(--color-muted))] transition hover:bg-[rgb(var(--color-surface-raised))] hover:text-[rgb(var(--color-text))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/35"
          >
            <BsChatDots className="h-4 w-4" />
            <span className="hidden md:inline">Feedback</span>
          </button>
          <ThemeToggle />
        </div>
      </div>
      <SiteGuidesModal
        isOpen={isGuidesOpen}
        onClose={() => setIsGuidesOpen(false)}
      />
      <FeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
        onSuccess={() => {
          setIsFeedbackOpen(false);
          setShowFeedbackSuccess(true);
        }}
      />
      {showFeedbackSuccess ? (
        <div
          role="alert"
          className="feedback-success-alert fixed left-1/2 top-4 z-[60] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-md border border-green-400/40 bg-green-500 px-4 py-3 text-center text-sm font-semibold text-white shadow-2xl"
        >
          Feedback sent successfully.
        </div>
      ) : null}
    </header>
  );
}
