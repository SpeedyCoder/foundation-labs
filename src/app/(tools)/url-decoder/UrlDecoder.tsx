"use client";

import { useState } from "react";

import { ConverterPanes } from "@/components/ConverterPanes";
import { CopyButton } from "@/components/CopyButton";
import { Checkbox } from "@/components/Options";
import { decodeUrl } from "@/lib/url";

export function UrlDecoder() {
  const [text, setText] = useState("");
  const [plusAsSpace, setPlusAsSpace] = useState(false);
  const { text: decoded, invalidCount } = decodeUrl(text, { plusAsSpace });

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <Checkbox
          label="Decode + as a space"
          checked={plusAsSpace}
          onChange={setPlusAsSpace}
        />
        <CopyButton
          intent="primary"
          disabled={decoded === ""}
          text={decoded}
          label="Copy"
        />
      </div>
      <ConverterPanes
        inputLabel="Encoded"
        outputLabel="Text"
        placeholder="blue%20bricks%20%26%20more"
        input={text}
        output={decoded}
        onInputChange={setText}
      />
      <p role="status" className="mt-3 min-h-6">
        {invalidCount > 0 &&
          (invalidCount === 1
            ? "Left 1 invalid % sequence as it was."
            : `Left ${invalidCount} invalid % sequences as they were.`)}
      </p>
    </>
  );
}
