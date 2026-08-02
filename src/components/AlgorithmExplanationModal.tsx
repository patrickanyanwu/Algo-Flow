import { useCallback, useEffect, useRef, useState } from "react";
import { BsX } from "react-icons/bs";
import { ALGORITHM_METADATA, PATHFINDING_ALGORITHMS } from "../utils/constants";
import { AlgorithmType } from "../utils/types";

const CLOSE_ANIMATION_MS = 140;

export function AlgorithmExplanationModal({
  isOpen,
  onClose,
  label,
  algorithm,
}: {
  isOpen: boolean;
  onClose: () => void;
  label: string;
  algorithm: AlgorithmType;
}) {
  const [isClosing, setIsClosing] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeTimeoutRef = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);
  const metadata = ALGORITHM_METADATA[algorithm];
  const algorithmName =
    PATHFINDING_ALGORITHMS.find((option) => option.value === algorithm)?.name ??
    algorithm;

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
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-6 ${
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
        aria-labelledby="algorithm-explanation-title"
        tabIndex={-1}
        className={`w-full max-w-lg rounded-md border border-gray-700 bg-[#1b1d21] p-5 text-gray-100 shadow-2xl focus:outline-none ${
          isClosing ? "feedback-modal-exit" : "feedback-modal-enter"
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase text-gray-400">
              {label}
            </p>
            <h2
              id="algorithm-explanation-title"
              className="text-xl font-semibold"
            >
              {algorithmName}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close algorithm explanation"
            onClick={closeModal}
            className="rounded-full bg-gray-800 p-1 text-gray-100 transition hover:bg-gray-700 focus:outline-none focus:ring focus:ring-sky-400/40"
          >
            <BsX className="h-6 w-6" />
          </button>
        </div>

        <div className="mt-5 grid gap-4">
          <section className="rounded-md bg-gray-800 p-4">
            <p className="text-xs uppercase text-gray-400">
              How it works
            </p>
            <p className="mt-2 text-sm leading-6 text-gray-100">
              {metadata.explanation}
            </p>
          </section>

          <div className="grid min-w-0 gap-2 sm:grid-cols-3">
            <InfoTile label="Time" value={metadata.timeComplexity} />
            <InfoTile label="Space" value={metadata.spaceComplexity} />
            <InfoTile
              label="Shortest path"
              value={metadata.guaranteesShortestPath ? "Guaranteed" : "Not guaranteed"}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded bg-gray-800 px-3 py-2">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="mt-1 text-sm font-semibold text-gray-100 [overflow-wrap:anywhere]">
        {value}
      </p>
    </div>
  );
}
