import Link from "next/link";

import { ToolPage } from "@/components/ToolPage";
import { toolMetadata } from "@/lib/tools";

import { UrlDecoder } from "./UrlDecoder";

export const metadata = toolMetadata("url-decoder");

export default function UrlDecoderPage() {
  return (
    <ToolPage
      slug="url-decoder"
      about={
        <>
          <h2>How to decode a URL</h2>
          <p>
            Paste a URL, a query string or any percent-encoded text, and the
            decoded text appears as you type. Each % followed by two hexadecimal
            digits is one byte, and the bytes are read as UTF-8. To go the other
            way, use the <Link href="/url-encoder">URL encoder</Link>.
          </p>
          <h2>When should + become a space?</h2>
          <p>
            Turn on &quot;Decode + as a space&quot; for query strings and form
            data, where + stands for a space. Leave it off for paths and other
            text, where + is a plus sign. An encoded plus sign, %2B, always
            decodes to +.
          </p>
          <h2>What happens to invalid sequences?</h2>
          <p>
            In JavaScript, decodeURIComponent throws &quot;URI malformed&quot;
            and returns nothing if a single sequence is broken. This decoder
            leaves the broken ones as they are, decodes the rest and tells you
            how many it left.
          </p>
          <h2>Why is there still a % code in the result?</h2>
          <p>
            The text was probably encoded twice. %2520 decodes to %20, which
            decodes to a space. Paste the result back in to decode it again.
          </p>
        </>
      }
    >
      <UrlDecoder />
    </ToolPage>
  );
}
