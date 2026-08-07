import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  BsBullseye,
  BsDiagram3,
  BsGrid3X3Gap,
  BsPalette,
  BsPlayFill,
  BsSignpostSplit,
  BsX,
} from "react-icons/bs";

const CLOSE_ANIMATION_MS = 140;

type GuideTabId = "grid" | "graph";

const COLOR_GUIDES = [
  {
    label: "Start",
    className: "bg-[rgb(var(--tile-start))]",
    shape: "rounded-sm",
    description: "The tile or node where the search begins.",
  },
  {
    label: "Target",
    className: "bg-[rgb(var(--tile-target))]",
    shape: "rounded-sm",
    description: "The tile or node the algorithm is trying to reach.",
  },
  {
    label: "Current",
    className: "bg-[rgb(var(--tile-current))]",
    shape: "rounded-sm",
    description: "The item being processed in the current frame or step.",
  },
  {
    label: "Frontier",
    className: "bg-[rgb(var(--tile-frontier))]",
    shape: "rounded-sm",
    description: "Discovered items waiting to be checked next.",
  },
  {
    label: "Visited",
    className: "bg-[rgb(var(--tile-visited))]",
    shape: "rounded-sm",
    description: "Items the algorithm has already checked.",
  },
  {
    label: "Path",
    className: "bg-[rgb(var(--tile-path))]",
    shape: "rounded-sm",
    description: "The final route reconstructed after the target is reached.",
  },
  {
    label: "Wall",
    className: "bg-[rgb(var(--tile-wall))]",
    shape: "rounded-sm",
    description: "Grid-only blocked tiles that algorithms cannot cross.",
  },
];

export function SiteGuidesModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [isClosing, setIsClosing] = useState(false);
  const [activeTab, setActiveTab] = useState<GuideTabId>("grid");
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

    setIsClosing(false);
    setActiveTab("grid");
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

  return createPortal(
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
        aria-labelledby="site-guides-modal-title"
        tabIndex={-1}
        className={`app-surface max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-lg border shadow-2xl focus:outline-none ${
          isClosing ? "feedback-modal-exit" : "feedback-modal-enter"
        }`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[rgb(var(--color-border))] p-5">
          <div>
            <p className="app-subtle text-xs font-semibold uppercase">
              Guides
            </p>
            <h2
              id="site-guides-modal-title"
              className="app-heading text-xl font-bold"
            >
              AlgoFlow guide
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
            className="grid grid-cols-2 gap-2 rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] p-1"
          >
            <GuideTabButton
              id="grid"
              label="Grid"
              icon={<BsGrid3X3Gap className="h-4 w-4" />}
              isActive={activeTab === "grid"}
              onSelect={setActiveTab}
            />
            <GuideTabButton
              id="graph"
              label="Graph"
              icon={<BsDiagram3 className="h-4 w-4" />}
              isActive={activeTab === "graph"}
              onSelect={setActiveTab}
            />
          </div>
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-5">
          {activeTab === "grid" ? <GridGuide /> : <GraphGuide />}
        </div>
      </div>
    </div>,
    document.body
  );
}

function GuideTabButton({
  id,
  label,
  icon,
  isActive,
  onSelect,
}: {
  id: GuideTabId;
  label: string;
  icon: ReactNode;
  isActive: boolean;
  onSelect: (id: GuideTabId) => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={() => onSelect(id)}
      className={
        isActive
          ? "inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[rgb(var(--color-accent))] px-4 text-sm font-bold text-white"
          : "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 text-sm font-bold text-[rgb(var(--color-muted))] transition hover:bg-[rgb(var(--color-surface))] hover:text-[rgb(var(--color-text))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/35"
      }
    >
      {icon}
      {label}
    </button>
  );
}

function GridGuide() {
  return (
    <div className="grid gap-5">
      <GuidePanel
        title="Grid Visualizer"
        icon={<BsGrid3X3Gap className="h-5 w-5" />}
        items={[
          "Choose an algorithm, run mode, maze, and speed from the grid controls.",
          "Drag the start and target tiles, then draw walls on empty tiles.",
          "Maze presets generate wall patterns; No Maze clears the board.",
          "Animate runs the full search. Step mode lets you inspect one decision at a time.",
          "Compare mode runs two algorithms on matching grids.",
        ]}
      />
      <div className="grid gap-5 lg:grid-cols-[1fr_1.15fr]">
        <GuidePanel
          title="Grid Algorithms"
          icon={<BsSignpostSplit className="h-5 w-5" />}
          items={[
            "BFS guarantees the shortest path on the unweighted grid.",
            "Dijkstra guarantees the shortest path by expanding the closest known tile first.",
            "A* guarantees the shortest path here because it uses a grid distance heuristic.",
            "DFS and Greedy are useful to study, but they do not guarantee the shortest path.",
          ]}
        />
        <ColorKey mode="grid" />
      </div>
      <InlineNote
        icon={<BsPlayFill className="h-5 w-5" />}
        title="Grid animation"
        text="Reset keeps your start, target, and walls while clearing search highlights."
      />
    </div>
  );
}

function GraphGuide() {
  return (
    <div className="grid gap-5">
      <GuidePanel
        title="Graph Builder"
        icon={<BsDiagram3 className="h-5 w-5" />}
        items={[
          "Use Preset to load 3-node, 5-node, or 10-node weighted graphs.",
          "Create Node adds a draggable node near the center of the canvas.",
          "Drag from a node's side handle to another node's handle to create an edge.",
          "Select a node to mark it as Start or Target. Select an edge to edit its weight.",
          "Run highlights current, frontier, visited, traversed edges, and the final path.",
        ]}
      />
      <div className="grid gap-5 lg:grid-cols-[1fr_1.15fr]">
        <GuidePanel
          title="Graph Algorithms"
          icon={<BsSignpostSplit className="h-5 w-5" />}
          items={[
            "BFS finds the fewest-edge path and ignores graph weights.",
            "DFS follows one branch deeply and does not guarantee the shortest path.",
            "Dijkstra uses positive edge weights and finds the lowest-cost route.",
            "A* combines graph weight cost with a visual distance estimate toward the target.",
            "Greedy follows the closest-looking node and does not guarantee the shortest route.",
          ]}
        />
        <ColorKey mode="graph" />
      </div>
      <InlineNote
        icon={<BsBullseye className="h-5 w-5" />}
        title="Graph endpoints"
        text="Start is blue, target is red, and graph reset keeps your nodes and edges while clearing run state."
      />
    </div>
  );
}

function ColorKey({ mode }: { mode: GuideTabId }) {
  const colorGuides =
    mode === "grid"
      ? COLOR_GUIDES
      : COLOR_GUIDES.filter((item) => item.label !== "Wall");

  return (
    <section className="rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[rgb(var(--color-accent))]/15 text-[rgb(var(--color-accent))]">
          <BsPalette className="h-5 w-5" />
        </div>
        <h3 className="app-heading text-lg font-bold">Color Key</h3>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {colorGuides.map((item) => (
          <div
            key={item.label}
            className="rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))] p-3"
          >
            <div className="flex items-center gap-2">
              <span
                className={`h-4 w-4 shrink-0 border border-white/60 ${item.shape} ${item.className}`}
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
    </section>
  );
}

function GuidePanel({
  title,
  icon,
  items,
}: {
  title: string;
  icon: ReactNode;
  items: string[];
}) {
  return (
    <section className="rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[rgb(var(--color-accent))]/15 text-[rgb(var(--color-accent))]">
          {icon}
        </div>
        <h3 className="app-heading text-lg font-bold">{title}</h3>
      </div>
      <div className="mt-4 grid gap-3">
        {items.map((item) => (
          <div
            key={item}
            className="rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))] p-3"
          >
            <p className="text-sm leading-6 text-[rgb(var(--color-muted))]">
              {item}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function InlineNote({
  icon,
  title,
  text,
}: {
  icon: ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="flex gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[rgb(var(--color-accent))]/15 text-[rgb(var(--color-accent))]">
        {icon}
      </div>
      <div>
        <p className="font-bold text-[rgb(var(--color-text))]">{title}</p>
        <p className="app-muted mt-1 text-sm leading-6">{text}</p>
      </div>
    </div>
  );
}
