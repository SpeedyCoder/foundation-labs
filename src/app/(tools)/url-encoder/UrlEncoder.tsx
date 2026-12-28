"use client";

import { useState } from "react";

import { ConverterPanes } from "@/components/ConverterPanes";
import { CopyButton } from "@/components/CopyButton";
import { OptionGroup } from "@/components/Options";
import { encodeUrl, type EncodeMode } from "@/lib/url";

const MODES: { value: EncodeMode; label: string; hint: string }[] = [
  {
    value: "component",
    label: "Component",
    hint: "For one part of a URL, such as a query value. Escapes / ? & = and # too.",
  },
  {
    value: "url",
    label: "Full URL",
    hint: "For a whole URL. Leaves / ? & = # and existing % codes alone, so the URL still works.",
  },
  {
    value: "form",
    label: "Form data",
    hint: "For form bodies and query strings that write a space as +.",
  },
];

export function UrlEncoder() {
  const [text, setText] = useState("");
  const [mode, setMode] = useState<EncodeMode>("component");
  const encoded = encodeUrl(text, mode);

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <OptionGroup
          label="What to encode"
          options={MODES}
          value={mode}
          onChange={setMode}
        />
        <CopyButton
          intent="primary"
          disabled={encoded === ""}
          text={encoded}
          label="Copy"
        />
      </div>
      <p className="mt-3 text-blue-400 dark:text-blue-800">
        {MODES.find(({ value }) => value === mode)?.hint}
      </p>
      <ConverterPanes
        inputLabel="Text"
        outputLabel="Encoded"
        placeholder="blue bricks & more"
        input={text}
        output={encoded}
        onInputChange={setText}
      />
    </>
  );
}
