import {
  BracketsCurly,
  Fingerprint,
  LinkBreak,
  LinkSimple,
  MarkdownLogo,
} from "@phosphor-icons/react/dist/ssr";
import { type Metadata } from "next";

export const SITE_NAME = "Foundation Labs";
export const SITE_URL = "https://foundationlabs.dev";

/** In the order the site lists them. The slug is also the tool's path. */
export const tools = [
  {
    slug: "json-formatter",
    name: "JSON Formatter",
    icon: BracketsCurly,
    title: "JSON Formatter: Sort Keys, Fold and Validate",
    description:
      "Format, validate and minify JSON online. Sort keys at every level and collapse any object or array. Runs in your browser, so your JSON is never uploaded.",
    tagline:
      "Format JSON, sort its keys and collapse the parts you don't need.",
  },
  {
    slug: "markdown-viewer",
    name: "Markdown Viewer",
    icon: MarkdownLogo,
    title: "Markdown Viewer with Line Comments",
    description:
      "View Markdown online and review it. Comment on any line or highlighted text, then copy all your comments at once. Files stay in your browser.",
    tagline:
      "Read Markdown, comment on any line or selection, then copy every comment at once.",
  },
  {
    slug: "url-encoder",
    name: "URL Encoder",
    icon: LinkSimple,
    title: "URL Encoder: Percent-Encode Text Online",
    description:
      "Percent-encode text for a query parameter, a full URL or form data as you type. Handles Unicode and emoji. Runs entirely in your browser.",
    tagline: "Percent-encode text so that it is safe to put in a URL.",
  },
  {
    slug: "url-decoder",
    name: "URL Decoder",
    icon: LinkBreak,
    title: "URL Decoder: Decode Percent-Encoded Text",
    description:
      "Decode percent-encoded URLs and query strings back to readable text as you type. Handles UTF-8, plus signs and broken sequences, all in your browser.",
    tagline: "Turn percent-encoded URLs back into readable text.",
  },
  {
    slug: "uuid-generator",
    name: "UUID Generator",
    icon: Fingerprint,
    title: "UUID Generator: Random v4 UUIDs in Bulk",
    description:
      "Generate up to 1,000 random version 4 UUIDs at once and copy one or all of them. Free, with no sign-up. Every UUID is generated in your browser.",
    tagline: "Generate random version 4 UUIDs, up to 1,000 at a time.",
  },
] as const;

export type Tool = (typeof tools)[number];

export function getTool(slug: Tool["slug"]): Tool {
  return tools.find((tool) => tool.slug === slug)!;
}

/** The metadata of a page. Nested fields do not merge with the root layout's. */
export function pageMetadata({
  path,
  title,
  description,
}: {
  path: string;
  title: string;
  description: string;
}): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      url: path,
      title,
      description,
      images: [{ url: "/og.png", width: 1200, height: 630, alt: SITE_NAME }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export function toolMetadata(slug: Tool["slug"]): Metadata {
  const { title, description } = getTool(slug);
  return pageMetadata({
    path: `/${slug}`,
    title: `${title} | ${SITE_NAME}`,
    description,
  });
}
