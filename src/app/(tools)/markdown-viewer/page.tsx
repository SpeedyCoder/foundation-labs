import { ToolPage } from "@/components/ToolPage";
import { toolMetadata } from "@/lib/tools";

import { MarkdownViewer } from "./MarkdownViewer";

export const metadata = toolMetadata("markdown-viewer");

export default function MarkdownViewerPage() {
  return (
    <ToolPage
      slug="markdown-viewer"
      about={
        <>
          <h2>How to comment on a Markdown file</h2>
          <p>
            Paste Markdown or open a .md file. To comment on a line, click its
            number in the margin. To comment on a few words, select them and
            click &quot;Comment&quot;. The numbers are the line numbers of the
            Markdown source, and a paragraph that spans several lines takes one
            comment as a whole. In code blocks, every line has its own number.
          </p>
          <h2>How to use the whole window</h2>
          <p>
            Click &quot;Full page&quot; to hide everything except the toolbar,
            the document and your comments. To go back, press Escape or click
            &quot;Exit full page&quot;.
          </p>
          <h2>What does &quot;Copy comments&quot; copy?</h2>
          <p>
            All of your comments as one block of Markdown, in document order.
            Each comes with its line number and the text it is about. You can
            paste that into a pull request or an email, or hand it to an AI
            assistant that wrote the document and should now revise it.
          </p>
          <h2>Which Markdown does it support?</h2>
          <p>
            CommonMark and the GitHub extensions, which are tables, task lists,
            strikethrough, footnotes and automatic links. Basic HTML works too.
            Scripts and other unsafe HTML are removed.
          </p>
          <h2>Where are my document and comments stored?</h2>
          <p>
            In your browser&apos;s storage, so they are still here after a
            reload. They are never uploaded, and &quot;Clear&quot; deletes them.
            Images on other sites only load if you click &quot;Load
            images&quot;, because that shows their host that you opened the
            document.
          </p>
        </>
      }
    >
      <MarkdownViewer />
    </ToolPage>
  );
}
