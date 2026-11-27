import type { SurfaceMock } from "@/app/_data/landing";

/* Static stand-ins for each surface: crisp vector geometry only, no motion.
   They are drawn as the product's own UI so the mock reads as a screenshot
   of that surface, not as an illustration of one. */

const card =
  "w-full overflow-hidden rounded-2xl border border-border bg-card shadow-xl shadow-black/30";

function FlowchartMock() {
  const node = "fill-card stroke-border";
  return (
    <div className={card}>
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <span className="font-mono text-[11px] text-muted-foreground">
          canvas · payments-retry
        </span>
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-1.5 rounded-full bg-primary" />
          <span className="size-1.5 rounded-full bg-muted-foreground/40" />
          <span className="size-1.5 rounded-full bg-muted-foreground/40" />
        </span>
      </div>

      <svg
        viewBox="0 0 320 200"
        className="h-auto w-full"
        role="img"
        aria-label="Flowchart: event routes to agent, then to spec and team"
      >
        <defs>
          <pattern id="canvas-dots" width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" fill="var(--border)" />
          </pattern>
          <marker
            id="flow-arrow"
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L8 4 L0 8 z" fill="var(--muted-foreground)" />
          </marker>
        </defs>

        <rect width="320" height="200" fill="url(#canvas-dots)" />

        <g
          fill="none"
          stroke="var(--muted-foreground)"
          strokeWidth="1.25"
          markerEnd="url(#flow-arrow)"
        >
          <path d="M96 100 H110 V44 H122" />
          <path d="M96 100 H110 V156 H122" />
          <path d="M210 44 H224 V100 H236" />
          <path d="M210 156 H224 V100 H236" />
        </g>

        <g className="font-mono" fontSize="10" textAnchor="middle">
          <rect x="16" y="80" width="80" height="40" rx="8" className={node} />
          <text x="56" y="104" fill="var(--foreground)">Event</text>

          <rect
            x="122"
            y="24"
            width="88"
            height="40"
            rx="8"
            className="fill-accent/40 stroke-primary/70"
          />
          <text x="166" y="48" fill="var(--foreground)">Agent</text>

          <rect x="122" y="136" width="88" height="40" rx="8" className={node} />
          <text x="166" y="160" fill="var(--foreground)">Spec</text>

          <rect x="236" y="80" width="68" height="40" rx="8" className={node} />
          <text x="270" y="104" fill="var(--foreground)">Team</text>
        </g>
      </svg>
    </div>
  );
}

function DocMock() {
  const line = "block h-2 rounded-full bg-muted-foreground/25";
  return (
    <div className={`${card} px-6 py-6 sm:px-8 sm:py-7`}>
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] text-muted-foreground">
          doc · spec/payments-retry
        </span>
        <span className="font-mono text-[11px] text-primary">agent editing</span>
      </div>

      <h4 className="mt-4 font-mono text-sm text-foreground">
        Payments retry flow
      </h4>

      <div className="mt-4 space-y-2.5">
        <span className={`${line} w-11/12`} />
        <span className={`${line} w-full`} />
        <span className={`${line} w-8/12`} />
      </div>

      <div className="mt-5 rounded-lg border border-primary/30 bg-accent/40 px-4 py-3">
        <span className={`${line} w-full bg-accent-foreground/30`} />
        <span className={`${line} mt-2 w-9/12 bg-accent-foreground/30`} />
      </div>

      <div className="mt-5 space-y-2.5">
        <span className={`${line} w-10/12`} />
        <span className={`${line} w-7/12`} />
      </div>
    </div>
  );
}

function BoardMock() {
  const columns: { name: string; count: string; cards: string[] }[] = [
    { name: "Backlog", count: "6", cards: ["Pricing page", "Auth audit"] },
    { name: "Building", count: "3", cards: ["Retry flow"] },
    { name: "Shipped", count: "12", cards: ["Onboarding", "Billing v2"] },
  ];

  return (
    <div className={`${card} p-4 sm:p-5`}>
      <div className="flex items-center justify-between pb-4">
        <span className="font-mono text-[11px] text-muted-foreground">
          board · org workspaces
        </span>
        <span className="font-mono text-[11px] text-primary">2 live</span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {columns.map((column) => (
          <div key={column.name}>
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                {column.name}
              </span>
              <span className="font-mono text-[10px] text-muted-foreground/70">
                {column.count}
              </span>
            </div>

            <div className="mt-3 space-y-2.5">
              {column.cards.map((cardName) => (
                <div
                  key={cardName}
                  className="rounded-lg border border-border bg-secondary px-3 py-2.5"
                >
                  <span className="block text-[11px] leading-tight text-foreground">
                    {cardName}
                  </span>
                  <span className="mt-2 flex items-center gap-1.5" aria-hidden="true">
                    <span className="size-1.5 rounded-full bg-primary" />
                    <span className="h-1.5 w-8 rounded-full bg-muted-foreground/25" />
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SurfaceMockView({ mock }: { mock: SurfaceMock }) {
  if (mock === "flowchart") return <FlowchartMock />;
  if (mock === "doc") return <DocMock />;
  return <BoardMock />;
}
