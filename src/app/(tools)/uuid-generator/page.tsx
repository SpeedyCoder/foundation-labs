"use client";

import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { ArrowsCounterClockwise, Copy } from "@phosphor-icons/react";
import { useState } from "react";
import { v4 as uuid } from "uuid";

export default function UUIDPage() {
  const [uuids, setUuids] = useState<string[]>(() => [uuid()]);
  const count = uuids.length;

  const setCount = (newCount: number) => {
    const missingIds = Array.from(
      { length: Math.max(0, newCount - count) },
      () => uuid(),
    );
    setUuids([...uuids.slice(0, newCount), ...missingIds]);
  };

  return (
    <div className="flex flex-col items-center">
      <div className="flex flex-col items-center gap-6 pt-6">
        <h1 className="text-moonstone-300 text-3xl font-bold">
          UUID Generator
        </h1>
        <div className="flex w-full flex-row items-center justify-between gap-4">
          <div className="flex flex-row items-center gap-4">
            <label className="font-bold">Count:</label>
            <Input
              id="count"
              type="number"
              value={count}
              className="w-16"
              onChange={(event) => {
                const newCount = parseInt(event.target.value);
                if (Number.isNaN(newCount)) {
                  return;
                }
                setCount(
                  newCount === 0 ? 1 : newCount < 0 ? newCount * -1 : newCount,
                );
              }}
            />
          </div>
          <Button onClick={() => setUuids(uuids.map(() => uuid()))}>
            <ArrowsCounterClockwise />
            Regenerate
          </Button>
        </div>

        <div className="group relative">
          <textarea
            id="uuids"
            className="w-[350px] resize-none rounded-lg border px-6 py-3 text-sm leading-6 outline-none sm:w-[400px] sm:text-base"
            rows={Math.min(count, 20)}
            readOnly
            value={uuids.join("\n")}
          />

          <Button
            className="absolute top-1 right-1 opacity-0 group-hover:opacity-100"
            intent="neutral"
            size="sm"
            onClick={() => {
              navigator.clipboard
                .writeText(uuids.join("\n"))
                .catch((error) =>
                  console.error("failed to copy email to clipboard", error),
                );
            }}
          >
            <Copy />
          </Button>
        </div>
      </div>
    </div>
  );
}
