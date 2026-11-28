# Nodex

**An AI agent workspace where the model doesn't just talk about your idea — it draws it, writes it, and edits it live beside you.**

Nodex gives every workspace two paired surfaces: an infinite **canvas** (tldraw) for diagrams and a **doc** (BlockNote) for specs. One Gemini-powered agent operates both, shape by shape and block by block, while your team watches in real time.

**Live demo:** [nodex-9mpsl7kqg-neerajgir75-6869s-projects.vercel.app](https://nodex-9mpsl7kqg-neerajgir75-6869s-projects.vercel.app/)

---

## Watch it work

The agent drawing a workspace live — shapes land one at a time, the spec writes itself beside them.

<video src="public/videos/hero.mp4" poster="public/videos/hero-poster.jpg" controls muted loop playsInline width="100%">
  <source src="public/videos/hero.webm" type="video/webm" />
  <source src="public/videos/hero.mp4" type="video/mp4" />
</video>

> Files live in `public/videos/` — `hero.mp4`, `hero.webm`, `hero-poster.jpg`.

---

## What's in it

| Surface | Built with | What the agent does there |
|---|---|---|
| **Canvas** | tldraw + a custom `entity-table` shape | Draws flowcharts, ERDs, architecture diagrams, org charts — one tool call per shape, rewired in place on request |
| **Doc** | BlockNote (Mantine) + Yjs | Turns a diagram into a written spec, rewrites one block, summarizes sections |
| **Team board** | Kanban over every workspace | Live cursors, drag-to-reorder status, jump into any canvas or doc |

Plus: Clerk auth + organizations, public read-only share links, PDF export, plan limits enforced server-side, Yjs collaboration over Supabase Realtime.

---

## How it works

Three waypoints, start to finish:

1. **Describe it** — plain language, no syntax. The agent asks teammate questions before a single shape lands.
2. **Watch the agent draw** — shapes appear one at a time on the canvas, spec writes itself beside them. You see the reasoning, not a finished blob.
3. **Keep iterating together** — point at any part, say what should change. The agent edits in place while the team watches the same surface move.

---

## Real-life uses

- **Startup schema design** — "Model our marketplace: buyers, sellers, orders, payouts." Get a reviewable ERD + a data-model doc in one pass, then "add a refunds table" and watch it get wired in.
- **Architecture reviews** — paste a messy service description, get an architecture diagram on canvas and an ADR-style doc next to it. Team joins via live cursors, argues about the arrows in real time.
- **Agency / client scoping** — describe the project once; client gets a read-only share link to the same canvas + spec. No exports, no stale screenshots.
- **Consulting deliverables** — flowchart the client's process, export doc + canvas as PDF at the end of the engagement.
- **Onboarding** — new hire asks "how does billing work here?", agent draws the flow and writes the explainer into the team's doc.
- **Teaching / workshops** — draw the concept live in front of the room; edit it when a question changes the framing.

---

## Architecture

### Big picture

```mermaid
flowchart LR
    subgraph Client["Browser (Next.js App Router, React 19)"]
        UI["Workspace page<br/>Resizable panels: Doc | Canvas"]
        Agent["AgentChatPanel<br/>useChat + client-side tool execution"]
        Tldraw["tldraw editor<br/>(live state)"]
        BN["BlockNote editor<br/>(live state)"]
    end

    subgraph Edge["Edge / Server"]
        MW["proxy.ts<br/>clerkMiddleware<br/>guards /dashboard /workspace /workspaces"]
        API["POST /api/agent<br/>streamText (Gemini)"]
        SA["Server actions<br/>workspace · canvas · doc · usage"]
    end

    subgraph Data["Data stores"]
        PG[("Postgres (Prisma)")]
        SB[("Supabase Realtime<br/>broadcast channels")]
    end

    subgraph External["External"]
        Clerk["Clerk<br/>auth, orgs, billing plans"]
        Gemini["Google Gemini<br/>gemini-3.5-flash-lite"]
    end

    UI --> MW
    Agent -- "UIMessage stream" --> API
    API --> Gemini
    API --> Clerk
    API -- "tool call (no execute)" --> Agent
    Agent -- "canvas/doc tools" --> Tldraw
    Agent -- "doc tools" --> BN
    Tldraw -- "debounced save" --> SA
    BN -- "Yjs merge + save" --> SA
    SA --> PG
    BN <-->|"Yjs updates + awareness"| SB
    MW --> Clerk
    SA --> Clerk
```

### The agent loop — tools execute in the browser, not the server

This is the core design decision. `/api/agent` defines tools **without** `execute`, so Gemini emits tool calls, the stream ships them to the browser, and the browser runs them against the *live* editors. The real state (unsaved tldraw store, in-flight BlockNote edits) only exists client-side, and the next request carries a fresh summary of both surfaces.

```mermaid
sequenceDiagram
    participant U as User
    participant H as AgentChatPanel (browser)
    participant A as POST /api/agent
    participant G as Gemini
    participant E as Live editors (tldraw / BlockNote)

    U->>H: "design the schema and document it"
    H->>A: UIMessage[] + workspaceId + canvasContext + docContext
    Note over A: checkUser → canAccessWorkspace → prompt quota (402 if exhausted)
    A->>G: streamText(system + canvas/doc summaries)
    G-->>A: tool calls (createEntityTable, createArrow, insertDocContent…)
    A-->>H: UIMessage stream (no execute on tools)
    H->>E: onToolCall → executeCanvasTool / executeDocTool
    E-->>H: ToolResult { success } (always, even on failure)
    Note over H: lastAssistantMessageIsCompleteWithToolCalls<br/>auto-resubmits with updated summaries
    G-->>A: final short summary text
    A-->>U: streamed reply
    Note over A: onFinish → recordPrompt(ownerId) —<br/>charged only after a successful answer
```

Key rules encoded in `SYSTEM_PROMPT` (`app/api/agent/route.ts`):

- One tool call per shape, with a caller-assigned id (`rect-1`) so later calls can reference it.
- ERDs use dedicated `entity-table` tools, never generic rectangles.
- Layout math: ≥100px vertical gap, ≥120px horizontal gap, box sized to its label, title 100px above the diagram.
- Targeted doc edits (insert / update one block / delete) instead of `replaceDoc`.

### Tool inventory (`lib/agent-tools.ts`)

```mermaid
flowchart TB
    subgraph Canvas["Canvas tools (fine-grained)"]
        C1[createRectangle / createEllipse / createText]
        C2[createArrow fromShapeId → toShapeId]
        C3[updateShape / deleteShape]
        C4[createEntityTable]
        C5[addColumn / updateColumn / removeColumn]
        C6[connectRelationship]
    end
    subgraph Doc["Doc tools (Markdown in, blocks out)"]
        D1[insertDocContent]
        D2[updateDocBlock]
        D3[deleteDocBlocks]
        D4[replaceDoc]
    end
    Schemas["Zod schemas = single source of truth<br/>server wraps in tool(), browser parses same schemas"]:::note
    classDef note fill:#1e293b,stroke:#38bdf8,color:#e2e8f0
```

A `ShapeIdMap` (`lib/agent-canvas.ts`) maps the model's fake ids to real tldraw ids, so a follow-up turn's arrow can connect to a shape created earlier in the same conversation.

### Doc collaboration & persistence

```mermaid
flowchart LR
    A["Editor A (BlockNote + Yjs)"] <-->|"broadcast: update / awareness / sync-request"| SB["Supabase Realtime channel doc:roomId"]
    B["Editor B"] <--> SB
    A -- "debounced saveDocContent(yjsState, content)" --> T["Postgres tx<br/>SELECT FOR UPDATE<br/>Y.mergeUpdates(stored, incoming)"]
    B -- same --> T
    T --> R[("Doc row: yjsState Bytes + content Json")]
    R -- "load on open: yjsState → base64 → provider" --> A
```

- Yjs state is the real-time source of truth; `content` (BlockNote JSON) is the readable copy for the agent, share view, and server features.
- Saves **merge** under a row lock instead of overwriting, so two collaborators saving at once can't drop each other's edits.
- Canvas saves are a debounced tldraw snapshot write (`saveCanvasContent`).
- Newcomers ask peers for full state via a `sync-request` broadcast before falling back to the saved state.

### Data model

```mermaid
erDiagram
    User ||--o{ Workspace : creates
    User ||--o{ AgentPrompt : sends
    Workspace ||--o| Doc : "exactly one"
    Workspace ||--o| Canvas : "exactly one"
    Workspace ||--o{ AgentPrompt : owns
    Workspace }o--|| ClerkOrg : "clerkOrgId (membership lives in Clerk)"

    User { string id PK  string clerkId UK  string email UK }
    Workspace { string id PK  string name  WorkspaceStatus status  float position  string shareToken UK }
    Doc { string id PK  json content  bytes yjsState }
    Canvas { string id PK  json content }
    AgentPrompt { string id PK  string ownerId  string userId FK  string workspaceId FK }
```

Notes:

- Workspace membership/roles are **not** in this schema — Clerk Organizations are the source of truth (`org:admin`, `org:member`, `org:viewer`). `clerkOrgId` is null for personal workspaces.
- `AgentPrompt` rows survive workspace deletion (`onDelete: SetNull`) so deleting a workspace can't reset monthly usage.
- `position` is a float: a dropped Kanban card takes the midpoint between neighbours; only the moved card is written.

### Auth, access, and billing

```mermaid
flowchart TD
    R[Request] --> M["proxy.ts: clerkMiddleware"]
    M -- "no userId on protected route" --> S[Redirect to sign-in]
    M --> P[Page / action]
    P --> CA["canAccessWorkspace(id)"]
    CA --> Q1{"workspace has clerkOrgId?"}
    Q1 -- no --> Q2{"creator.clerkId == userId?"}
    Q1 -- yes --> Q3{"active org matches?<br/>else scan membership list"}
    Q2 -->|yes| OK[Allow]:::ok
    Q3 -->|yes| OK
    CA -- "workspace page" --> NF["notFound() (404, not 403)"]
    P --> B["getEntitlements(ownerId)<br/>Clerk billing subscription → plan features"]
    B --> L{limits}
    L --> L1["FREE: 3 workspaces, 20 prompts/mo"]
    L --> L2["paid: 500 / 2000 prompts per member<br/>unlimited_workspaces · public_sharing · pdf_export"]
    classDef ok fill:#14532d,stroke:#22c55e,color:#bbf7d0
```

Quota is checked **before** Gemini is called (cost nothing when exhausted → `402 prompt_limit_reached`), and `recordPrompt` runs in `onFinish`, so a failed stream costs nothing. Free usage lives in `lib/plan-limits.ts`; paid allowances come from Clerk plan feature slugs in `lib/billing.ts`.

### Request lifecycle of one workspace view

```mermaid
flowchart TD
    V["GET /workspace/:id?view=doc|canvas|both"] --> CA2["canAccessWorkspace → 404 if not"]
    CA2 --> Q["prisma.workspace.findUnique<br/>name, shareToken, doc.content, doc.yjsState, canvas.content"]
    Q --> E["getEntitlements(owner) → share/pdf/plan flags"]
    E --> L["ResizablePanelGroup: Doc panel (35%) | Handle | Canvas panel (75%)"]
    L --> Y["DocEditor: yjsState → SupabaseYjsProvider<br/>(live collab) + BlockNote"]
    L --> T["CanvasEditor: TLEditorSnapshot → tldraw"]
    Y & T --> C["WorkspaceEditorsContext:<br/>header UI reaches live editors"]
```

---

## Project structure

```
app/
  page.tsx                  # landing (copy lives in app/_data/landing.ts)
  (main)/dashboard          # recent workspaces + prompt entry
  (main)/workspaces         # Kanban board (drag-and-drop, DnD)
  (main)/workspace/[id]     # the workspace: view switcher, resizable panels
    _components/            # CanvasEditor, AgentChatPanel, ShareDialog, …
  api/agent/route.ts        # Gemini streaming endpoint (tools without execute)
  shared/[token]            # public read-only share view (no sign-in)
actions/                    # server actions: workspace, canvas, doc, usage, check-user
components/                 # AppShell, DocEditor, EntityTable (custom tldraw shape), ui/
hooks/                      # use-workspace-agent-chat, use-collaborative-doc, use-fetch
lib/                        # agent-tools, agent-canvas, agent-doc, billing, prisma,
                            # supabase-yjs-provider, workspace-access, plan-limits
prisma/                     # schema + migrations (Postgres)
proxy.ts                    # Clerk middleware (Next 16 middleware entry)
public/videos/              # hero.mp4 / hero.webm / hero-poster.jpg
```

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Canvas | tldraw 5 (+ custom `entity-table` shape), `@tldraw/sync` |
| Docs | BlockNote 0.57, Yjs, y-prosemirror |
| Realtime | Supabase Realtime broadcast (Yjs provider) |
| AI | Vercel AI SDK 7 (`streamText`, `useChat`), Google Gemini `gemini-3.5-flash-lite`, Zod tool schemas |
| Auth + billing | Clerk (middleware, organizations, plan features), `@clerk/nextjs` PricingTable |
| DB | Postgres + Prisma 7 (`prisma-client` generator, `@prisma/adapter-pg`) |
| UI | shadcn/ui, Radix, Mantine (BlockNote theme), lucide-react, sonner |
| Export | `@blocknote/xl-pdf-exporter`, `jspdf`, `@react-pdf/renderer` |
| Package manager | Bun |

---

## Getting started

```bash
bun install          # runs `prisma generate` via postinstall
bun run dev          # http://localhost:3000
```

### Environment (`.env`)

```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=...
CLERK_SECRET_KEY=...
DATABASE_URL=...              # Postgres transaction-mode pooler
DIRECT_URL=...                # Postgres session-mode pooler (migrations)
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
GOOGLE_GENERATIVE_AI_API_KEY=...
```

### Database

```bash
bunx prisma migrate dev      # apply prisma/migrations
bunx prisma studio           # inspect rows
```

### Free-plan limits

`FREE_WORKSPACE_LIMIT = 3`, `FREE_MONTHLY_PROMPTS = 20` (both in `lib/plan-limits.ts`). Paid tiers come from Clerk plan features: `agent_prompts_500`, `agent_prompts_2000` (per member), `unlimited_workspaces`, `public_sharing`, `pdf_export`.

---

## Deployment

Deployed on Vercel: [open the live app](https://nodex-9mpsl7kqg-neerajgir75-6869s-projects.vercel.app/). Set the same environment variables in the project settings; run migrations against the production database before shipping.

---

**Made with ❤️ by Neeraj**
