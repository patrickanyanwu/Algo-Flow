import { useCallback, useEffect, useRef, useState } from "react";
import {
  BsBarChart,
  BsGrid3X3Gap,
  BsInfoCircle,
  BsLayers,
  BsSignpostSplit,
  BsX,
} from "react-icons/bs";

type GuideTabId = "overview" | "colors" | "modes" | "stats" | "paths";

type GuideTab = {
  id: GuideTabId;
  label: string;
  icon: React.ReactNode;
};

const CLOSE_ANIMATION_MS = 140;

const GUIDE_TABS: GuideTab[] = [
  { id: "overview", label: "Overview", icon: <BsInfoCircle /> },
  { id: "colors", label: "Colors", icon: <BsGrid3X3Gap /> },
  { id: "modes", label: "Modes", icon: <BsLayers /> },
  { id: "stats", label: "Stats", icon: <BsBarChart /> },
  { id: "paths", label: "Shortest Path", icon: <BsSignpostSplit /> },
];

const COLOR_GUIDES = [
  {
    label: "Start",
    className: "bg-[rgb(var(--tile-start))]",
    description: "The tile where the algorithm begins searching.",
  },
  {
    label: "Target",
    className: "bg-[rgb(var(--tile-target))]",
    description: "The tile the algorithm is trying to reach.",
  },
  {
    label: "Wall",
    className: "bg-[rgb(var(--tile-wall))]",
    description: "A blocked tile. Algorithms cannot move through walls.",
  },
  {
    label: "Current",
    className: "bg-[rgb(var(--tile-current))]",
    description: "The tile currently being processed in Step mode.",
  },
  {
    label: "Frontier",
    className: "bg-[rgb(var(--tile-frontier))]",
    description: "Discovered tiles waiting to be checked next.",
  },
  {
    label: "Visited",
    className: "bg-[rgb(var(--tile-visited))]",
    description: "Tiles the algorithm has already checked.",
  },
  {
    label: "Path",
    className: "bg-[rgb(var(--tile-path))]",
    description: "The final route traced after the target is reached.",
  },
];

export function GuidesModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [activeTab, setActiveTab] = useState<GuideTabId>("overview");
  const [isClosing, setIsClosing] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeTimeoutRef = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const closeModal = useCallback(() => {
    if (isClosing) {
      return;
    }

    setIsClosing(true);
    if (closeTimeoutRef.current) {
      window.clearTimeout(closeTimeoutRef.current);
    }

    closeTimeoutRef.current = window.setTimeout(() => {
      onCloseRef.current();
    }, CLOSE_ANIMATION_MS);
  }, [isClosing]);

  useEffect(() => {
    if (!isOpen) {
      setIsClosing(false);
      return;
    }

    setActiveTab("overview");
    setIsClosing(false);
    window.setTimeout(() => modalRef.current?.focus(), 0);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeModal();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeModal, isOpen]);

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) {
        window.clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-6 ${
        isClosing ? "feedback-overlay-exit" : "feedback-overlay-enter"
      }`}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          closeModal();
        }
      }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="guides-modal-title"
        tabIndex={-1}
        className={`app-surface max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-lg border shadow-2xl focus:outline-none ${
          isClosing ? "feedback-modal-exit" : "feedback-modal-enter"
        }`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[rgb(var(--color-border))] p-5">
          <div>
            <p className="app-subtle text-xs font-semibold uppercase">
              Guides
            </p>
            <h2 id="guides-modal-title" className="app-heading text-xl font-bold">
              Learn AlgoFlow
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close guides"
            onClick={closeModal}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] text-[rgb(var(--color-text))] transition hover:bg-[rgb(var(--color-surface-raised))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/35"
          >
            <BsX className="h-6 w-6" />
          </button>
        </div>

        <div className="border-b border-[rgb(var(--color-border))] px-5 pt-4">
          <div
            role="tablist"
            aria-label="Guide sections"
            className="flex gap-2 overflow-x-auto pb-4"
          >
            {GUIDE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={
                  activeTab === tab.id
                    ? "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md bg-[rgb(var(--color-accent))] px-3 py-2 text-sm font-bold text-white"
                    : "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] px-3 py-2 text-sm font-bold text-[rgb(var(--color-muted))] transition hover:bg-[rgb(var(--color-surface-raised))] hover:text-[rgb(var(--color-text))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/35"
                }
              >
                <span className="text-base">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-[56vh] overflow-y-auto p-5">
          {activeTab === "overview" ? <OverviewTab /> : null}
          {activeTab === "colors" ? <ColorsTab /> : null}
          {activeTab === "modes" ? <ModesTab /> : null}
          {activeTab === "stats" ? <StatsTab /> : null}
          {activeTab === "paths" ? <ShortestPathTab /> : null}
        </div>
      </div>
    </div>
  );
}

function OverviewTab() {
  return (
    <GuideSection
      title="How AlgoFlow works"
      items={[
        "Choose an algorithm from the nav.",
        "Draw walls, generate a maze, or move the start and target tiles.",
        "Use Animate to watch the search run automatically.",
        "Use Step to inspect one decision at a time with Previous and Next.",
        "Use Compare to run two algorithms on the same board.",
      ]}
    />
  );
}

function ColorsTab() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {COLOR_GUIDES.map((item) => (
        <div
          key={item.label}
          className="rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] p-3"
        >
          <div className="flex items-center gap-2">
            <span
              className={`h-4 w-4 shrink-0 rounded-sm border border-sky-200 ${item.className}`}
            />
            <p className="font-bold text-[rgb(var(--color-text))]">
              {item.label}
            </p>
          </div>
          <p className="app-muted mt-2 text-sm leading-6">
            {item.description}
          </p>
        </div>
      ))}
    </div>
  );
}

function ModesTab() {
  return (
    <GuideSection
      title="Modes and controls"
      items={[
        "Single mode focuses on one algorithm and one grid.",
        "Compare mode runs Algorithm A and Algorithm B against matching walls.",
        "Animate mode runs automatically using the selected speed.",
        "Step mode lets you go forward or backward one step at a time.",
        "Maze controls generate walls; No Maze clears the board.",
      ]}
    />
  );
}

function StatsTab() {
  return (
    <GuideSection
      title="Stats"
      items={[
        "Visited is how many tiles the algorithm checked.",
        "Path is the number of moves in the final route.",
        "Target shows whether the algorithm is still searching, reached the target, or found that it is blocked.",
        "Time complexity describes how work grows as the grid grows.",
        "Space complexity describes how memory usage grows.",
        "V means vertices, which are grid tiles here. E means edges, which are possible moves between neighboring tiles.",
      ]}
    />
  );
}

function ShortestPathTab() {
  return (
    <GuideSection
      title="Shortest path behavior"
      items={[
        "BFS guarantees the shortest path on this unweighted grid.",
        "Dijkstra guarantees the shortest path by expanding the closest known tile first.",
        "A* guarantees the shortest path here because it uses a Manhattan heuristic on a grid.",
        "DFS does not guarantee the shortest path because it follows one branch deeply.",
        "Greedy does not guarantee the shortest path because it chases what looks closest to the target.",
        "Parent links remember where each tile came from, then trace backward to draw the final path.",
      ]}
    />
  );
}

function GuideSection({
  title,
  items,
}: {
  title: string;
  items: string[];
}) {
  return (
    <section>
      <h3 className="app-heading text-lg font-bold text-[rgb(var(--color-text))]">
        {title}
      </h3>
      <div className="mt-4 grid gap-3">
        {items.map((item) => (
          <div key={item} className="rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] p-3">
            <p className="text-sm leading-6 text-[rgb(var(--color-muted))]">
              {item}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
