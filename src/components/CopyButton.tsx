"use client";

import { Check, Copy, Warning } from "@phosphor-icons/react";
import { useState } from "react";

import { Button, type ButtonProps } from "@/components/Button";
import { cn } from "@/lib/utils";

const ICONS = { idle: <Copy />, copied: <Check />, failed: <Warning /> };

type CopyButtonProps = Omit<ButtonProps, "children" | "onClick" | "asChild"> & {
  /** A function if making the text is slow, to only do that when needed. */
  text: string | (() => string);
  /** Leave out for an icon button, and set `aria-label` instead. */
  label?: string;
};

export function CopyButton({ text, label, ...props }: CopyButtonProps) {
  const [result, setResult] = useState<{
    text: CopyButtonProps["text"];
    isCopied: boolean;
  }>();
  // A result is about the text at the time.
  const status =
    result?.text !== text ? "idle" : result.isCopied ? "copied" : "failed";

  const copy = async () => {
    let isCopied = true;
    try {
      await navigator.clipboard.writeText(
        typeof text === "string" ? text : text(),
      );
    } catch (error) {
      console.error("failed to copy to clipboard", error);
      isCopied = false;
    }
    setResult({ text, isCopied });
    setTimeout(() => setResult(undefined), 2000);
  };

  return (
    <Button intent="neutral" onClick={copy} {...props}>
      {ICONS[status]}
      <span aria-live="polite" className={cn(!label && "sr-only")}>
        {{ idle: label, copied: "Copied", failed: "Copy failed" }[status]}
      </span>
    </Button>
  );
}
