"use client";

import { Check, Copy } from "@phosphor-icons/react";
import { useState } from "react";

import { Button, type ButtonProps } from "@/components/Button";

type CopyButtonProps = Omit<ButtonProps, "children" | "onClick" | "asChild"> & {
  text: string;
  /** Leave out for an icon button, and set `aria-label` instead. */
  label?: string;
};

export function CopyButton({ text, label, ...props }: CopyButtonProps) {
  const [copiedText, setCopiedText] = useState<string>();
  const isCopied = copiedText === text;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(text);
      setTimeout(() => setCopiedText(undefined), 2000);
    } catch (error) {
      console.error("failed to copy to clipboard", error);
    }
  };

  return (
    <Button intent="neutral" onClick={copy} {...props}>
      {isCopied ? <Check /> : <Copy />}
      {label && <span aria-live="polite">{isCopied ? "Copied" : label}</span>}
    </Button>
  );
}
