import { ArrowRight, Fingerprint } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";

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

      {/* The tools are bricks pressed onto the wall below. Each one covers the
          studs it sits on, which show again when it lifts on hover. */}
      <section
        aria-label="Tools"
        className="-mb-2 flex flex-col gap-x-0.5 sm:flex-row"
      >
        <Link
          href="/uuid-generator"
          className="brick z-10 flex h-24 items-center gap-4 bg-blue-300 px-6 text-white transition-[translate,background-color] duration-200 hover:bg-blue-400 motion-safe:hover:-translate-y-2 sm:w-110 dark:bg-blue-600 dark:hover:bg-blue-700"
        >
          <Fingerprint
            aria-hidden
            className="size-8 text-blue-800 dark:text-blue-900"
          />
          <span className="text-2xl font-medium tracking-tight">
            UUID Generator
          </span>
          <ArrowRight
            aria-hidden
            className="ml-auto size-6 text-blue-800 dark:text-blue-900"
          />
        </Link>
        <div className="brick flex h-24 items-center bg-white px-6 text-xl text-blue-400 sm:w-90 dark:bg-blue-200 dark:text-blue-800">
          More tools coming soon!
        </div>
      </section>
    </div>
  );
}
