import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";

import { games } from "@/lib/games";
import { pageMetadata, SITE_NAME, tools } from "@/lib/tools";
import { cn } from "@/lib/utils";

export const metadata = pageMetadata({
  path: "/",
  title: `${SITE_NAME}: Minimalist Online Developer Tools`,
  description:
    "Free developer tools that run in your browser: JSON formatter, Markdown viewer with comments, URL encoder and decoder, and UUID generator, plus small browser games.",
});

/**
 * Two courses of three bricks, with the joints offset like in a real wall. A
 * brick lifts on hover if no other brick is on top of it.
 */
const TOOL_BRICKS = [
  "lg:col-span-9 motion-safe:hover:-translate-y-2",
  "lg:col-span-9 sm:motion-safe:hover:-translate-y-2",
  "lg:col-span-8 lg:motion-safe:hover:-translate-y-2",
  "lg:col-span-8",
  "lg:col-span-9",
  "lg:col-span-9",
];

/**
 * One course of two bricks on desktop, stacked on narrow screens. Each brick
 * lifts on hover when nothing sits above it.
 */
const GAME_BRICKS = [
  "lg:col-span-13 motion-safe:hover:-translate-y-2",
  "lg:col-span-13 sm:motion-safe:hover:-translate-y-2",
];

export default function HomePage() {
  return (
    <div className="page-width flex flex-1 flex-col justify-between gap-16 pt-10 sm:pt-16">
      <div>
        <h1 className="max-w-[20ch] text-[clamp(2.75rem,7vw,5.75rem)] leading-[0.98] font-semibold tracking-[-0.035em] text-balance">
          Minimalist online tooling for developers
        </h1>
        <p className="mt-6 text-xl text-blue-400 sm:text-2xl dark:text-blue-800">
          Making online tooling beautiful. One tool at a time.
        </p>
      </div>

      <div className="flex flex-col gap-12 sm:gap-14">
        <section aria-labelledby="tools-heading">
          <h2
            id="tools-heading"
            className="text-2xl font-semibold tracking-tight"
          >
            Tools
          </h2>
          {/* Two courses of bricks. Each one covers the studs below it, so
              bricks further down need to be further back. At full width a
              column is 40px, the distance between two studs. */}
          <div className="mt-5 grid max-w-260 sm:grid-cols-2 lg:grid-cols-26">
            {tools.map(({ slug, name, icon: Icon }, index) => (
              <Link
                key={slug}
                href={`/${slug}`}
                style={{ zIndex: tools.length - index }}
                className={cn(
                  "brick mr-0.5 flex h-24 items-center gap-4 bg-blue-300 px-6 text-white shadow-[inset_0_-2px_rgb(0_0_0/0.25)] transition-[translate,background-color] duration-200 hover:bg-blue-400 dark:bg-blue-600 dark:hover:bg-blue-700",
                  TOOL_BRICKS[index],
                )}
              >
                <Icon
                  aria-hidden
                  className="size-8 shrink-0 text-blue-800 dark:text-blue-900"
                />
                <span className="text-2xl font-medium tracking-tight">
                  {name}
                </span>
                <ArrowRight
                  aria-hidden
                  className="ml-auto size-6 shrink-0 text-blue-800 dark:text-blue-900"
                />
              </Link>
            ))}
            <div
              className={cn(
                "brick mr-0.5 flex h-24 items-center bg-white px-6 text-xl text-blue-400 dark:bg-blue-200 dark:text-blue-800",
                TOOL_BRICKS[tools.length],
              )}
            >
              More tools coming soon!
            </div>
          </div>
        </section>

        {/* The games sit on the wall below, covering its top studs until they
            lift on hover. */}
        <section aria-labelledby="games-heading">
          <h2
            id="games-heading"
            className="text-2xl font-semibold tracking-tight"
          >
            Games
          </h2>
          <p className="mt-2 text-lg text-blue-400 dark:text-blue-800">
            Small games that run in your browser, with no download or sign-up.
          </p>
          <div className="mt-6 -mb-2 grid max-w-260 sm:grid-cols-2 lg:grid-cols-26">
            {games.map(
              (
                {
                  name,
                  href,
                  icon: Icon,
                  description,
                  brickClassName,
                  accentClassName,
                  descriptionClassName,
                },
                index,
              ) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ zIndex: games.length - index }}
                  className={cn(
                    "brick mr-0.5 flex min-h-28 items-center gap-4 px-6 py-5 text-white shadow-[inset_0_-2px_rgb(0_0_0/0.25)] transition-[translate,background-color] duration-200",
                    brickClassName,
                    GAME_BRICKS[index],
                  )}
                >
                  <Icon
                    aria-hidden
                    className={cn("size-8 shrink-0", accentClassName)}
                  />
                  <span className="min-w-0">
                    <span className="block text-2xl font-medium tracking-tight">
                      {name}
                    </span>
                    <span
                      className={cn(
                        "mt-1 block text-sm leading-snug",
                        descriptionClassName,
                      )}
                    >
                      {description}
                    </span>
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className={cn("ml-auto size-6 shrink-0", accentClassName)}
                  />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ),
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
