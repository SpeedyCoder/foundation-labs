import Link from "next/link";

import { ToolPage } from "@/components/ToolPage";
import { toolMetadata } from "@/lib/tools";

import { UrlEncoder } from "./UrlEncoder";

export const metadata = toolMetadata("url-encoder");

export default function UrlEncoderPage() {
  return (
    <ToolPage
      slug="url-encoder"
      about={
        <>
          <h2>What is URL encoding?</h2>
          <p>
            A URL can only contain a limited set of ASCII characters, and some
            of those have a special meaning. URL encoding, also called
            percent-encoding, replaces each byte of any other character with a %
            and two hexadecimal digits. A space becomes %20, and é becomes
            %C3%A9 because it takes two bytes in UTF-8.
          </p>
          <h2>Should I encode a component or the full URL?</h2>
          <p>
            Use &quot;Component&quot; for a single value that you are about to
            put into a URL, such as a search term or a redirect address. It
            matches encodeURIComponent in JavaScript. Use &quot;Full URL&quot;
            when you have a complete address with spaces or accented letters in
            it. It keeps the characters that separate the parts of a URL, and
            any % codes that are already there.
          </p>
          <h2>Why is a space sometimes + and sometimes %20?</h2>
          <p>
            %20 works everywhere in a URL. HTML forms use an older format,
            application/x-www-form-urlencoded, that writes a space as +. That
            only works in query strings and form bodies. Choose &quot;Form
            data&quot; if the receiving end expects it.
          </p>
          <h2>Why did %20 turn into %2520?</h2>
          <p>
            The text was already encoded, and &quot;Component&quot; and
            &quot;Form data&quot; encode its % again as %25. If it is a whole
            URL, choose &quot;Full URL&quot;. If it is a single value, run it
            through the <Link href="/url-decoder">URL decoder</Link> first.
          </p>
        </>
      }
    >
      <UrlEncoder />
    </ToolPage>
  );
}
