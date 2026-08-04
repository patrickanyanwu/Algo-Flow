import { ReactNode, useRef, useState } from "react";

export function Tooltip({
  content,
  children,
  className = "",
}: {
  content: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [position, setPosition] = useState({ left: 16, top: 16 });

  const showTooltip = () => {
    const trigger = triggerRef.current;
    const tooltip = tooltipRef.current;

    if (!trigger || !tooltip) {
      setIsVisible(true);
      return;
    }

    const triggerRect = trigger.getBoundingClientRect();
    const tooltipWidth = Math.min(320, window.innerWidth - 32);
    const tooltipHeight = tooltip.offsetHeight || 72;
    const unclampedLeft =
      triggerRect.left + triggerRect.width / 2 - tooltipWidth / 2;
    const left = Math.min(
      Math.max(16, unclampedLeft),
      window.innerWidth - tooltipWidth - 16
    );
    const top =
      triggerRect.top - tooltipHeight - 8 > 8
        ? triggerRect.top - tooltipHeight - 8
        : triggerRect.bottom + 8;

    setPosition({ left, top });
    setIsVisible(true);
  };

  const hideTooltip = () => {
    setIsVisible(false);
  };

  return (
    <span
      ref={triggerRef}
      className={`inline-flex cursor-help items-center justify-center ${className}`}
      onMouseEnter={showTooltip}
      onMouseLeave={hideTooltip}
      onFocusCapture={showTooltip}
      onBlurCapture={hideTooltip}
    >
      {children}
      <span
        ref={tooltipRef}
        role="tooltip"
        style={{
          left: `${position.left}px`,
          top: `${position.top}px`,
        }}
        className={`pointer-events-none fixed z-50 w-[min(20rem,calc(100vw-2rem))] rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))] px-3 py-2 text-left text-xs font-normal leading-5 text-[rgb(var(--color-text))] shadow-xl transition-opacity duration-150 [overflow-wrap:anywhere] ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
      >
        {content}
      </span>
    </span>
  );
}
