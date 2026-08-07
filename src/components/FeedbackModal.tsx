import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ValidationError, useForm } from "@formspree/react";
import { BsChevronDown, BsX } from "react-icons/bs";

type FeedbackFormFields = {
  topic: string;
  email: string;
  message: string;
};

const TOPIC_OPTIONS = [
  "Bug report",
  "Feature idea",
  "Learning feedback",
  "Other",
];
const CLOSE_ANIMATION_MS = 140;

export function FeedbackModal({
  isOpen,
  onClose,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [state, handleSubmit, reset] =
    useForm<FeedbackFormFields>("xvzejewr");
  const [isClosing, setIsClosing] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeTimeoutRef = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);
  const onSuccessRef = useRef(onSuccess);
  const resetRef = useRef(reset);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    onSuccessRef.current = onSuccess;
  }, [onSuccess]);

  useEffect(() => {
    resetRef.current = reset;
  }, [reset]);

  const startClose = useCallback((afterClose: () => void) => {
    if (state.submitting || isClosing) {
      return;
    }

    setIsClosing(true);
    if (closeTimeoutRef.current) {
      window.clearTimeout(closeTimeoutRef.current);
    }

    closeTimeoutRef.current = window.setTimeout(() => {
      afterClose();
    }, CLOSE_ANIMATION_MS);
  }, [isClosing, state.submitting]);

  const closeModal = useCallback(() => {
    startClose(() => onCloseRef.current());
  }, [startClose]);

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
  }, [isOpen, closeModal]);

  useEffect(() => {
    if (!isOpen) {
      setIsClosing(false);
      return;
    }

    setIsClosing(false);
    resetRef.current();
    window.setTimeout(() => modalRef.current?.focus(), 0);
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) {
        window.clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (state.succeeded) {
      startClose(() => onSuccessRef.current());
    }
  }, [startClose, state.succeeded]);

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
        aria-labelledby="feedback-modal-title"
        tabIndex={-1}
        className={`app-surface w-full max-w-md rounded-lg border p-5 shadow-2xl focus:outline-none ${
          isClosing ? "feedback-modal-exit" : "feedback-modal-enter"
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="app-subtle text-xs font-semibold uppercase">
              Feedback
            </p>
            <h2 id="feedback-modal-title" className="app-heading text-xl font-bold">
              Help improve AlgoFlow
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close feedback form"
            disabled={state.submitting}
            onClick={closeModal}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] text-[rgb(var(--color-text))] transition hover:bg-[rgb(var(--color-surface-raised))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/35 disabled:pointer-events-none disabled:opacity-50"
          >
            <BsX className="h-6 w-6" />
          </button>
        </div>

        <form className="mt-5 grid gap-4" onSubmit={handleSubmit}>
          <div className="grid gap-1.5">
            <label
              htmlFor="feedback-topic"
              className="text-sm font-medium text-[rgb(var(--color-muted))]"
            >
              Topic
            </label>
            <div className="relative">
              <select
                id="feedback-topic"
                name="topic"
                required
                className="min-h-11 w-full appearance-none rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] px-3 py-2 pr-12 text-sm text-[rgb(var(--color-text))] outline-none transition focus:border-[rgb(var(--color-accent))] focus:ring-2 focus:ring-[rgb(var(--color-accent))]/20"
                defaultValue=""
              >
                <option value="" disabled>
                  Choose a topic
                </option>
                {TOPIC_OPTIONS.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </select>
              <BsChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(var(--color-muted))]" />
            </div>
            <ValidationError
              field="topic"
              errors={state.errors}
              className="text-sm text-red-300"
            />
          </div>

          <div className="grid gap-1.5">
            <label
              htmlFor="feedback-email"
              className="text-sm font-medium text-[rgb(var(--color-muted))]"
            >
              Email
            </label>
            <input
              id="feedback-email"
              type="email"
              name="email"
              required
              className="min-h-11 rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] px-3 py-2 text-sm text-[rgb(var(--color-text))] outline-none transition placeholder:text-[rgb(var(--color-subtle))] focus:border-[rgb(var(--color-accent))] focus:ring-2 focus:ring-[rgb(var(--color-accent))]/20"
              placeholder="you@example.com"
            />
            <ValidationError
              field="email"
              errors={state.errors}
              className="text-sm text-red-300"
            />
          </div>

          <div className="grid gap-1.5">
            <label
              htmlFor="feedback-message"
              className="text-sm font-medium text-[rgb(var(--color-muted))]"
            >
              Message
            </label>
            <textarea
              id="feedback-message"
              name="message"
              required
              rows={5}
              className="resize-y rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] px-3 py-2 text-sm leading-6 text-[rgb(var(--color-text))] outline-none transition placeholder:text-[rgb(var(--color-subtle))] focus:border-[rgb(var(--color-accent))] focus:ring-2 focus:ring-[rgb(var(--color-accent))]/20"
              placeholder="Tell me what happened or what would help you learn better."
            />
            <ValidationError
              field="message"
              errors={state.errors}
              className="text-sm text-red-300"
            />
          </div>

          <ValidationError
            errors={state.errors}
            className="text-sm text-red-300"
          />

          <button
            type="submit"
            disabled={state.submitting}
            className="min-h-11 rounded-md bg-[rgb(var(--color-accent))] px-4 py-2 text-sm font-bold text-white transition hover:bg-[rgb(var(--color-accent-strong))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/35 disabled:pointer-events-none disabled:opacity-50"
          >
            {state.submitting ? "Sending..." : "Send feedback"}
          </button>
        </form>
      </div>
    </div>,
    document.body
  );
}
