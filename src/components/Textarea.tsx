import * as React from "react";

import { cn } from "@/lib/utils";

/** A monospace text field, for source text rather than prose. */
export function Textarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      spellCheck={false}
      autoCapitalize="off"
      autoComplete="off"
      autoCorrect="off"
      className={cn(
        "block w-full resize-none rounded-lg bg-white p-4 font-mono text-base leading-6 text-blue-300 placeholder:text-blue-400/70 sm:text-sm sm:leading-6 dark:bg-blue-200 dark:text-blue-950 dark:placeholder:text-blue-800/70",
        className,
      )}
      {...props}
    />
  );
}
