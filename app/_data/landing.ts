export type Cta = {
  label: string;
  href: string;
};

export type SurfaceIcon = "workflow" | "file-text" | "kanban";
export type SurfaceMock = "flowchart" | "doc" | "board";

export type Surface = {
  key: string;
  icon: SurfaceIcon;
  title: string;
  description: string;
  bullets: string[];
  mock: SurfaceMock;
};

export type Step = {
  key: string;
  title: string;
  description: string;
};

export type LandingCopy = {
  hero: {
    eyebrow: string;
    headline: { lead: string; accent: string; tail: string };
    subtitle: string;
    ctas: [Cta, Cta];
    video: { webm: string; mp4: string; poster: string; alt: string };
  };
  audiences: { label: string; items: string[] };
  features: {
    id: string;
    heading: { lead: string; accent: string };
    lede: string;
    surfaces: Surface[];
  };
  howItWorks: {
    id: string;
    heading: { lead: string; accent: string };
    lede: string;
    steps: Step[];
  };
  pricing: {
    id: string;
    heading: { lead: string; accent: string };
    placeholder: { badge: string; note: string };
  };
  closing: {
    heading: { lead: string; accent: string };
    lede: string;
    cta: Cta;
  };
  footer: { line: string };
};

export const landing: LandingCopy = {
  hero: {
    eyebrow: "Early Access",
    headline: {
      lead: "An ",
      accent: "Nodex",
      tail: " for whatever you’re building",
    },
    subtitle:
      "A shared canvas where an AI agent draws, writes, and builds alongside you and your team, live in the same room.",
    ctas: [
      { label: "Start building free", href: "/sign-up" },
      { label: "See how it works", href: "#how-it-works" },
    ],
    video: {
      webm: "/videos/hero.webm",
      mp4: "/videos/hero.mp4",
      poster: "/videos/hero-poster.jpg",
      alt: "Nodex workspace: an agent drawing on the canvas while the team watches live",
    },
  },

  audiences: {
    label: "Built for",
    items: [
      "Product teams",
      "Founders",
      "Solo builders",
      "Agencies",
      "Consultants",
    ],
  },

  features: {
    id: "product",
    heading: {
      lead: "One agent, one workspace, ",
      accent: "your whole team",
    },
    lede: "Three surfaces share the same context, so a diagram, a spec, and a plan never drift apart.",
    surfaces: [
      {
        key: "canvas",
        icon: "workflow",
        title: "Canvas",
        description:
          "An infinite whiteboard where the agent draws flowcharts, ERDs, architecture diagrams, and org charts shape by shape, and edits them in place when you ask.",
        bullets: [
          "Flowcharts, ERDs, architecture diagrams, and org charts",
          "Placed shape by shape, never a flattened image",
          "Rewired in place: move, relabel, reconnect on request",
        ],
        mock: "flowchart",
      },
      {
        key: "docs",
        icon: "file-text",
        title: "Docs",
        description:
          "A block editor where the agent turns a diagram into a written spec, then rewrites or summarizes sections on command.",
        bullets: [
          "Turns any diagram into a written spec",
          "Rewrites one section without touching the rest",
          "Summarizes long specs for review and handoff",
        ],
        mock: "doc",
      },
      {
        key: "team-board",
        icon: "kanban",
        title: "Team board",
        description:
          "A Kanban board of every workspace in your org, with live cursors so teammates can jump in together.",
        bullets: [
          "Every workspace in the org on one board",
          "Live cursors show who is where, right now",
          "Jump into any canvas or doc in one click",
        ],
        mock: "board",
      },
    ],
  },

  howItWorks: {
    id: "how-it-works",
    heading: {
      lead: "How it works, ",
      accent: "three waypoints",
    },
    lede: "From the first sentence to a surface your whole team can stand on.",
    steps: [
      {
        key: "describe",
        title: "Describe it",
        description:
          "Tell the agent what you are building, in plain language. It asks the questions a teammate would ask before a single shape lands.",
      },
      {
        key: "watch",
        title: "Watch the agent draw",
        description:
          "Shapes appear one at a time on the canvas, then the spec writes itself beside them. You see the reasoning, not a finished blob.",
      },
      {
        key: "iterate",
        title: "Keep iterating together",
        description:
          "Point at any part and say what should change. The agent edits in place while your team watches the same surface move.",
      },
    ],
  },

  pricing: {
    id: "pricing",
    heading: { lead: "Pricing that ", accent: "stays out of the way" },
    placeholder: {
      badge: "Placeholder",
      note: "Plans and tiers land here once they are finalised. Nothing to compare yet, so nothing to guess.",
    },
  },

  closing: {
    heading: { lead: "Put your next idea ", accent: "on the map" },
    lede: "Early access is open. Bring the team, bring the messy first draft.",
    cta: { label: "Start building free", href: "/sign-up" },
  },

  footer: { line: "Made with ❤️ by Neeraj" },
};
