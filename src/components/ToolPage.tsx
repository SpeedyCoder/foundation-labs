import Link from "next/link";

import { getTool, SITE_NAME, SITE_URL, type Tool, tools } from "@/lib/tools";

type ToolPageProps = {
  slug: Tool["slug"];
  /** The tool itself. */
  children: React.ReactNode;
  /** Help below the tool, as h2 headings and paragraphs. */
  about: React.ReactNode;
};

export function ToolPage({ slug, children, about }: ToolPageProps) {
  const tool = getTool(slug);
  return (
    <div className="page-width full-page:max-w-none full-page:px-4 full-page:pt-0 full-page:pb-4 pt-10 pb-20 sm:pt-16">
      <StructuredData tool={tool} />
      <h1 className="full-page:hidden text-5xl font-semibold tracking-[-0.035em] sm:text-7xl">
        {tool.name}
      </h1>
      <p className="full-page:hidden mt-4 text-xl text-balance text-blue-400 dark:text-blue-800">
        {tool.tagline}
      </p>

      <div className="full-page:mt-0 mt-8 sm:mt-10">{children}</div>

      <section className="about full-page:hidden mt-20">{about}</section>

      <nav aria-label="Other tools" className="full-page:hidden mt-14">
        <h2 className="text-2xl font-semibold tracking-tight">Other tools</h2>
        <ul className="mt-4 flex flex-wrap gap-3">
          {tools
            .filter((other) => other !== tool)
            .map(({ slug, name, icon: Icon }) => (
              <li key={slug}>
                <Link
                  href={`/${slug}`}
                  className="flex h-11 items-center gap-2.5 rounded-lg bg-white px-4 font-medium transition-colors hover:bg-blue-900 dark:bg-blue-200 dark:hover:bg-blue-300"
                >
                  <Icon aria-hidden className="size-5" />
                  {name}
                </Link>
              </li>
            ))}
        </ul>
      </nav>
    </div>
  );
}

function StructuredData({ tool }: { tool: Tool }) {
  const url = `${SITE_URL}/${tool.slug}`;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: tool.name,
        url,
        description: tool.description,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
          { "@type": "ListItem", position: 2, name: tool.name, item: url },
        ],
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replaceAll("<", "\\u003c"),
      }}
    />
  );
}
