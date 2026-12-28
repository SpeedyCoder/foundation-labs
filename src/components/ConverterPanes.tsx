"use client";

import { Textarea } from "@/components/Textarea";

type ConverterPanesProps = {
  inputLabel: string;
  outputLabel: string;
  placeholder: string;
  input: string;
  output: string;
  onInputChange: (input: string) => void;
};

/** An input and, next to it, what it converts to. */
export function ConverterPanes({
  inputLabel,
  outputLabel,
  placeholder,
  input,
  output,
  onInputChange,
}: ConverterPanesProps) {
  return (
    <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
      <label className="block font-medium">
        {inputLabel}
        <Textarea
          className="mt-2 h-60 font-normal lg:h-80"
          placeholder={placeholder}
          value={input}
          onChange={(event) => onInputChange(event.target.value)}
        />
      </label>
      <label className="block font-medium">
        {outputLabel}
        <Textarea
          readOnly
          className="mt-2 h-60 font-normal break-all lg:h-80"
          value={output}
        />
      </label>
    </div>
  );
}
