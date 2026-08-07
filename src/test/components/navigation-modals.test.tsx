import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { act } from "react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FeedbackModal } from "../../components/FeedbackModal";
import { SiteGuidesModal } from "../../components/SiteGuidesModal";
import { SiteNav } from "../../components/SiteNav";
import { ThemeToggle } from "../../components/ThemeToggle";
import { ThemeProvider } from "../../context/ThemeContext";

const formState = {
  submitting: false,
  succeeded: false,
  errors: [],
};
const resetForm = vi.fn();
const submitForm = vi.fn((event: Event) => event.preventDefault());

vi.mock("@formspree/react", () => ({
  useForm: () => [formState, submitForm, resetForm],
  ValidationError: ({ field }: { field?: string }) =>
    field ? <span data-testid={`${field}-error`} /> : <span data-testid="form-error" />,
}));

function renderWithProviders(ui: React.ReactNode) {
  return render(
    <MemoryRouter>
      <ThemeProvider>{ui}</ThemeProvider>
    </MemoryRouter>
  );
}

describe("navigation and modal components", () => {
  beforeEach(() => {
    formState.submitting = false;
    formState.succeeded = false;
  });

  it("renders site navigation and opens guide and feedback dialogs", () => {
    renderWithProviders(<SiteNav />);

    expect(screen.getByRole("link", { name: /algoflow/i })).toHaveAttribute(
      "href",
      "/"
    );
    expect(screen.getByRole("link", { name: /grid/i })).toHaveAttribute(
      "href",
      "/visualiser/grid"
    );
    expect(screen.getByRole("link", { name: /graph/i })).toHaveAttribute(
      "href",
      "/visualiser/graph"
    );

    fireEvent.click(screen.getByRole("button", { name: /guides/i }));
    expect(screen.getByRole("dialog", { name: /algoflow guide/i })).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Close guides" }));
  });

  it("shows and clears feedback success alert from the site nav", () => {
    vi.useFakeTimers();
    formState.succeeded = true;
    renderWithProviders(<SiteNav />);

    fireEvent.click(screen.getByRole("button", { name: /feedback/i }));
    act(() => vi.runOnlyPendingTimers());
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Feedback sent successfully."
    );

    act(() => vi.advanceTimersByTime(4000));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    vi.useRealTimers();
  });

  it("switches guide tabs and closes with Escape", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(<SiteGuidesModal isOpen onClose={onClose} />);

    expect(screen.getByText("Grid Visualizer")).toBeVisible();
    fireEvent.click(screen.getByRole("tab", { name: /graph/i }));
    expect(screen.getByText("Graph Builder")).toBeVisible();

    fireEvent.keyDown(window, { key: "Escape" });
    act(() => vi.runOnlyPendingTimers());
    expect(onClose).toHaveBeenCalledOnce();
    vi.useRealTimers();
  });

  it("renders feedback form, submits, and handles success close", async () => {
    const onSuccess = vi.fn();
    const { rerender } = render(
      <FeedbackModal isOpen onClose={vi.fn()} onSuccess={onSuccess} />
    );

    expect(resetForm).toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Topic"), {
      target: { value: "Bug report" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Message"), {
      target: { value: "Something happened" },
    });
    fireEvent.submit(screen.getByRole("button", { name: "Send feedback" }));
    expect(submitForm).toHaveBeenCalled();

    vi.useFakeTimers();
    formState.succeeded = true;
    rerender(<FeedbackModal isOpen onClose={vi.fn()} onSuccess={onSuccess} />);
    act(() => vi.runOnlyPendingTimers());
    expect(onSuccess).toHaveBeenCalledOnce();
    vi.useRealTimers();

    await waitFor(() => expect(screen.getByLabelText("Topic")).toBeVisible());
  });

  it("disables feedback close and submit while submitting", () => {
    formState.submitting = true;
    render(<FeedbackModal isOpen onClose={vi.fn()} onSuccess={vi.fn()} />);

    expect(
      screen.getByRole("button", { name: "Close feedback form" })
    ).toBeDisabled();
    expect(screen.getByRole("button", { name: "Sending..." })).toBeDisabled();
  });

  it("toggles theme through ThemeToggle", () => {
    renderWithProviders(<ThemeToggle />);

    const toggle = screen.getByRole("button", {
      name: "Switch to dark theme",
    });
    fireEvent.click(toggle);
    expect(window.localStorage.getItem("algoflow-theme")).toBe("dark");
  });
});
