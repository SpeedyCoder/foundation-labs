/** The logo (an F built from three bricks) and the site name. */
export function Brand() {
  return (
    <span className="inline-flex items-center gap-2.5 text-xl font-semibold tracking-tight">
      <svg viewBox="4 2 24 28" aria-hidden className="h-8">
        <path
          className="fill-blue-600"
          d="M6 6V3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3h4V3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3h4V3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3h1a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z"
        />
        <rect
          className="fill-blue-700"
          x="4"
          y="14"
          width="16"
          height="8"
          rx="1"
        />
        <rect
          className="fill-blue-800"
          x="4"
          y="22"
          width="8"
          height="8"
          rx="1"
        />
      </svg>
      Foundation Labs
    </span>
  );
}
