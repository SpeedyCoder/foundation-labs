import { ToolPage } from "@/components/ToolPage";
import { toolMetadata } from "@/lib/tools";

import { JsonFormatter } from "./JsonFormatter";

export const metadata = toolMetadata("json-formatter");

export default function JsonFormatterPage() {
  return (
    <ToolPage
      slug="json-formatter"
      about={
        <>
          <h2>How to format JSON</h2>
          <p>
            Paste JSON into the input field and the formatted version appears
            next to it. Choose an indent of 2 spaces, 4 spaces or a tab. If the
            JSON is invalid, you get the line and column of the first error.
          </p>
          <h2>How to collapse part of a JSON document</h2>
          <p>
            Click the arrow beside any object or array to hide its contents.
            &quot;Collapse all&quot; leaves only the top level open, which is a
            quick way to see how a large response is laid out. Collapsing only
            changes the view. The copy buttons always copy the whole document.
          </p>
          <h2>How does key sorting work?</h2>
          <p>
            &quot;Sort keys&quot; orders the keys of every object, however
            deeply nested, by character code. Uppercase letters therefore come
            before lowercase ones. Arrays keep their order, because order in an
            array has meaning. Sorting two documents first makes them much
            easier to diff.
          </p>
          <h2>Does formatting change my data?</h2>
          <p>
            No. Many formatters read JSON into JavaScript objects, which rounds
            long numbers such as 12345678901234567890 and drops duplicate keys.
            This one keeps every number, string and key as you wrote it.
          </p>
          <h2>Is my JSON uploaded anywhere?</h2>
          <p>
            No. The formatter is JavaScript running in this tab, and it does not
            send or store what you paste.
          </p>
        </>
      }
    >
      <JsonFormatter />
    </ToolPage>
  );
}
