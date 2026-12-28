import { useId } from "react";

type OptionGroupProps<Value extends string> = {
  label: string;
  options: { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
};

/** A row of options, of which one is selected. */
export function OptionGroup<Value extends string>({
  label,
  options,
  value,
  onChange,
}: OptionGroupProps<Value>) {
  const name = useId();
  return (
    <fieldset className="flex rounded-lg bg-white p-1 dark:bg-blue-200">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <label
          key={option.value}
          className="flex h-9 cursor-pointer items-center rounded-md px-3 font-medium whitespace-nowrap transition-colors not-has-checked:hover:bg-blue-900 has-checked:bg-blue-500 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue-600 dark:not-has-checked:hover:bg-blue-300 dark:has-checked:bg-blue-600"
        >
          <input
            type="radio"
            className="sr-only"
            name={name}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}

type CheckboxProps = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

export function Checkbox({ label, checked, onChange }: CheckboxProps) {
  return (
    <label className="flex h-11 cursor-pointer items-center gap-2.5 rounded-lg bg-white px-4 font-medium transition-colors hover:bg-blue-900 dark:bg-blue-200 dark:hover:bg-blue-300">
      <input
        type="checkbox"
        className="size-4 cursor-pointer accent-blue-500 dark:accent-blue-700"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  );
}
