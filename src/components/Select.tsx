import { ChangeEvent } from "react";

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
  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-1 sm:w-auto">
      <label className="text-xs text-gray-300 ml-1" htmlFor={label}>
        {label}
      </label>
      <select
        disabled={isDisabled}
        className="w-full min-w-0 max-w-[calc(100vw-2rem)] cursor-pointer rounded-md bg-gray-700 p-2 transition ease-in hover:bg-gray-800 active:border-0 active:ring-0 disabled:pointer-events-none sm:w-auto sm:min-w-[10rem]"
        id={label}
        value={value}
        onChange={onChange}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.name}
          </option>
        ))}
      </select>
    </div>
  );
}
