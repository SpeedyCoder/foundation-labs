"use client";

import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { cn } from "@/lib/utils";
import {
  ArrowsClockwise,
  Check,
  Copy,
  Minus,
  Plus,
} from "@phosphor-icons/react";
import { useState, useSyncExternalStore } from "react";
import { v4 as uuid } from "uuid";

const MAX_COUNT = 1000;

const noSubscription = () => () => undefined;

/** False in the prerendered HTML and while hydrating, true from then on. */
function useIsHydrated() {
  return useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
}

export default function UUIDPage() {
  // The page is prerendered, so a UUID in its HTML would be the same for every
  // visitor. Hold back a hidden placeholder until this browser has its own.
  const isHydrated = useIsHydrated();
  const [uuids, setUuids] = useState<string[]>(() => [uuid()]);
  const [copiedText, setCopiedText] = useState<string>();
  const count = uuids.length;
  const allUuids = uuids.join("\n");

  const setCount = (value: number) => {
    const newCount = Math.min(Math.max(Math.abs(value), 1), MAX_COUNT);
    const missingIds = Array.from(
      { length: Math.max(0, newCount - count) },
      () => uuid(),
    );
    setUuids([...uuids.slice(0, newCount), ...missingIds]);
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(text);
      setTimeout(() => setCopiedText(undefined), 2000);
    } catch (error) {
      console.error("failed to copy to clipboard", error);
    }
  };

  return (
    <div className="page-width pt-10 pb-20 sm:pt-16">
      <h1 className="text-5xl font-semibold tracking-[-0.035em] sm:text-7xl">
        UUID Generator
      </h1>

      <div className="mt-8 flex flex-wrap gap-3 sm:mt-10">
        <div className="flex rounded-lg bg-white dark:bg-blue-200">
          <Button
            intent="ghost"
            size="icon"
            aria-label="Remove one"
            disabled={count === 1}
            onClick={() => setCount(count - 1)}
          >
            <Minus />
          </Button>
          <Input
            id="count"
            aria-label="Count"
            type="number"
            min={1}
            max={MAX_COUNT}
            value={count}
            className="w-16 px-1 text-center text-lg font-medium"
            onChange={(event) => {
              const newCount = parseInt(event.target.value);
              if (!Number.isNaN(newCount)) {
                setCount(newCount);
              }
            }}
          />
          <Button
            intent="ghost"
            size="icon"
            aria-label="Add one"
            disabled={count === MAX_COUNT}
            onClick={() => setCount(count + 1)}
          >
            <Plus />
          </Button>
        </div>
        <Button onClick={() => setUuids(uuids.map(() => uuid()))}>
          <ArrowsClockwise />
          Regenerate
        </Button>
        <Button id="copy" intent="neutral" onClick={() => copy(allUuids)}>
          {copiedText === allUuids ? <Check /> : <Copy />}
          <span aria-live="polite">
            {copiedText === allUuids
              ? "Copied"
              : count === 1
                ? "Copy"
                : "Copy all"}
          </span>
        </Button>
      </div>

      <ul
        id="uuids"
        className={cn(
          "mt-8 max-w-2xl divide-y divide-blue-900 dark:divide-blue-300",
          !isHydrated && "invisible",
        )}
      >
        {uuids.map((id, index) => (
          <li key={index} className="flex items-center justify-between py-1.5">
            <span className="font-mono text-[clamp(0.6875rem,3.45vw,1.375rem)] whitespace-nowrap">
              {isHydrated ? id : "00000000-0000-0000-0000-000000000000"}
            </span>
            <Button
              intent="ghost"
              size="icon"
              aria-label={`Copy ${isHydrated ? id : ""}`}
              onClick={() => copy(id)}
            >
              {copiedText === id ? <Check /> : <Copy />}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
