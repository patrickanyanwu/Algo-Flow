import { useCallback, useEffect, useRef, useState } from "react";
import { ValidationError, useForm } from "@formspree/react";
import { BsX } from "react-icons/bs";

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
        aria-labelledby="feedback-modal-title"
        tabIndex={-1}
        className={`w-full max-w-md rounded-md border border-gray-700 bg-[#1b1d21] p-5 text-gray-100 shadow-2xl focus:outline-none ${
          isClosing ? "feedback-modal-exit" : "feedback-modal-enter"
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase text-gray-400">
              Feedback
            </p>
            <h2 id="feedback-modal-title" className="text-xl font-semibold">
              Help improve AlgoFlow
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close feedback form"
            disabled={state.submitting}
            onClick={closeModal}
            className="rounded-full bg-gray-800 p-1 text-gray-100 transition hover:bg-gray-700 focus:outline-none focus:ring focus:ring-sky-400/40 disabled:pointer-events-none disabled:opacity-50"
          >
            <BsX className="h-6 w-6" />
          </button>
        </div>

        <form className="mt-5 grid gap-4" onSubmit={handleSubmit}>
          <div className="grid gap-1.5">
            <label
              htmlFor="feedback-topic"
              className="text-sm text-gray-200"
            >
              Topic
            </label>
            <select
              id="feedback-topic"
              name="topic"
              required
              className="rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-100 outline-none transition focus:border-sky-400 focus:ring focus:ring-sky-400/20"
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
            <ValidationError
              field="topic"
              errors={state.errors}
              className="text-sm text-red-300"
            />
          </div>

          <div className="grid gap-1.5">
            <label
              htmlFor="feedback-email"
              className="text-sm text-gray-200"
            >
              Email
            </label>
            <input
              id="feedback-email"
              type="email"
              name="email"
              required
              className="rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-100 outline-none transition placeholder:text-gray-500 focus:border-sky-400 focus:ring focus:ring-sky-400/20"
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
              className="text-sm text-gray-200"
            >
              Message
            </label>
            <textarea
              id="feedback-message"
              name="message"
              required
              rows={5}
              className="resize-y rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm leading-6 text-gray-100 outline-none transition placeholder:text-gray-500 focus:border-sky-400 focus:ring focus:ring-sky-400/20"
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
            className="rounded-md bg-sky-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-600 focus:outline-none focus:ring focus:ring-sky-300/40 disabled:pointer-events-none disabled:opacity-50"
          >
            {state.submitting ? "Sending..." : "Send feedback"}
          </button>
        </form>
      </div>
    </div>
  );
}
