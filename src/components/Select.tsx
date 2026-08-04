import { ChangeEvent, useId } from "react";
import { BsChevronDown } from "react-icons/bs";
import { FieldSelect } from "./ui";

export function Select({
  value,
  onChange,
  options,
  label,
  isDisabled,
}: {
  value: string | number;
  label: string;
  onChange: (value: ChangeEvent<HTMLSelectElement>) => void;
  options: { value: string | number; name: string }[];
  isDisabled?: boolean;
}) {
  const id = useId();

  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-1">
      <label
        className="app-subtle ml-1 text-xs font-semibold uppercase"
        htmlFor={id}
      >
        {label}
      </label>
      <div className="relative w-full">
        <FieldSelect
          disabled={isDisabled}
          className="w-full max-w-[calc(100vw-2rem)] appearance-none pr-12"
          id={id}
          value={value}
          onChange={onChange}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.name}
            </option>
          ))}
        </FieldSelect>
        <BsChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(var(--color-muted))]" />
      </div>
    </div>
  );
}
