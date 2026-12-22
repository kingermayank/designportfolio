/**
 * Work content lenses — each category switches the right-column view.
 * Visual Craft keeps the project grid; Product Strategy and Design Engineering use
 * curated lists / DE cards. About lives on its own `/about` page.
 */

export type WorkLensId = "visual" | "systems" | "engineering";

export type WorkLens = {
  id: WorkLensId;
  label: string;
  /** Deep-link hash (/#visual-craft). */
  anchor: string;
  /** Route path for this lens. */
  path: string;
};

export const WORK_LENSES: WorkLens[] = [
  { id: "visual", label: "Visual Craft", anchor: "visual-craft", path: "/" },
  { id: "systems", label: "Product Strategy", anchor: "product-strategy", path: "/product-strategy" },
  { id: "engineering", label: "Design Engineering", anchor: "design-engineering", path: "/design-engineering" },
];

export type WorkListItem = {
  id: string;
  /** Opens this case study when present. */
  slug?: string;
  title: string;
  meta: string;
  body: string;
  thumb?: string;
  shade: string;
  /** Category chips on the Product Strategy card. */
  badges?: string[];
  /** Ordered media shown in the Product Strategy detail carousel. */
  gallery?: Array<{
    src: string;
    caption: string;
  }>;
  year?: number;
};

/** Product Strategy — the Ikon Technologies product-lead studies. */
export const SYSTEMS_LIST: WorkListItem[] = [
  {
    id: "ikon-data-dictionary",
    slug: "ikon-data-dictionary",
    title: "Unified company data and uncovered ~$72K in annual savings",
    meta: "Ikon Technologies · Data Dictionary · 2024",
    body: "Catalogued internal, first-party, and third-party data with definitions aligned across teams, ending cross-team ambiguity and surfacing duplicate vendor payments worth roughly $6,000 a month.",
    thumb: "/ikon/thumbs/dictionary.jpg?v=3",
    shade: "#FFFFFF",
    badges: ["Data Strategy", "Product Enablement", "Business Analysis"],
    gallery: [
      {
        src: "/systems%20thinking/data%20dictionary_1.png",
        caption: "Unified data dictionary overview and source catalogue.",
      },
      {
        src: "/systems%20thinking/data%20dictionary_2.png",
        caption: "Data dictionary relationships and aligned definitions.",
      },
    ],
    year: 2024,
  },
  {
    id: "ikon-blueprint",
    slug: "ikon-service-blueprint",
    title: "Created the operational blueprint that accelerated warehouse transformation",
    meta: "Ikon Technologies · Service Blueprint · 2024",
    body: "Mapped the device lifecycle end to end across accounting, operations, warehouse, and dealership, providing the blueprint NetSuite consultants used to start the warehouse management system project.",
    thumb: "/systems%20thinking/flow.png",
    shade: "#A9B2BB",
    badges: ["Service Design", "Systems Mapping", "Process Transformation"],
    gallery: [
      {
        src: "/systems%20thinking/tunr.png",
        caption: "End-to-end operational source-of-truth map.",
      },
      {
        src: "/systems%20thinking/figjam.png",
        caption: "Collaborative service-blueprint workspace in FigJam.",
      },
    ],
    year: 2024,
  },
  {
    id: "ikon-analytics",
    slug: "ikon-analytics",
    title: "Aligned 4 teams around one definition of product success",
    meta: "Ikon Technologies · Product Analytics · 2024",
    body: "Sales, ops, leadership, and product each tracked different metrics. Mapped every web and mobile workflow to HEART goals and instrumented them, giving Toolbox one shared definition of success.",
    thumb: "/systems%20thinking/Slide%2016_9%20-%2060.png",
    shade: "#FFFFFF",
    badges: ["Product Analytics", "Growth Strategy"],
    gallery: [
      {
        src: "/systems%20thinking/Slide%2016_9%20-%2060.png",
        caption: "HEART metrics framework used as the project thumbnail.",
      },
      {
        src: "/systems%20thinking/data%20analytics.png",
        caption: "Product analytics instrumentation and measurement model.",
      },
    ],
    year: 2024,
  },
  {
    id: "ikon-agentic",
    slug: "ikon-agentic-outreach",
    title: "Deployed conversational AI to automate bookings and cut operating costs",
    meta: "Ikon Technologies · AI/ML Integration · 2025",
    body: "Automated dealership service outreach end to end with Stella AI, identifying customers, running the call, checking live availability, and booking autonomously, with humans on exceptions only.",
    thumb: "/systems%20thinking/Slide%2016_9%20-%2061.png",
    shade: "#FFFFFF",
    badges: [
      "Strategic Partnerships",
      "Executive Alignment",
      "Agentic Outreach",
    ],
    year: 2025,
  },
];

export type EngKind =
  | "Component"
  | "Surface"
  | "Website"
  | "npm package"
  | "Marketing Landing Page"
  | "B2B SaaS tool"
  | "3D Model"
  | "Prototyping Sandbox"
  | "Side Project"
  | "Multiplayer Game"
  | "Gifting App"
  | "3D Web App"
  | "3D Racing Game"
  | "3D Character Studio"
  | "macOS App"
  | "3D Learning Game";



export type EngContentBlock = { monoTitle?: boolean; plainMedia?: boolean; caption?: string } & (
  | { id: string; type: "text"; title?: string; body: string }
  | { id: string; type: "video"; title?: string; src: string; poster?: string; caption?: string }
  | { id: string; type: "image"; title?: string; src: string; alt: string }
  | { id: string; type: "embed"; title: string; body?: string; src: string; href?: string; linkLabel?: string }
);

export type EngComponent = {
  id: string;
  title: string;
  kind: EngKind;
  body: string;
  src?: string;
  video?: boolean;
  thumb?: string;
  cardVideo?: string;
  shade: string;
  /** Live site — websites use this as the primary outbound action. */
  href?: string;
  /** Optional label for the primary outbound action. */
  hrefLabel?: string;
  /** Optional secondary outbound action for design explorations. */
  explorationsHref?: string;
  explorationsLabel?: string;
  /** Same-origin (or absolute) URL loaded in the modal iframe playground. */
  embedUrl?: string;
  /** Show the linked recording when the live app needs a desktop viewport. */
  desktopEmbedOnly?: boolean;
  /** Optional ordered text, video, and embed sections below the project summary. */
  content?: EngContentBlock[];
  /** Tech stack shown under the stage. */
  stack?: string[];
  /** Process tools displayed beside the thumbnail title. */
  tools?: { name: string; logo: string; href: string }[];
  /** Short note on how it was built. */
  note?: string;
  /** Exportable source snippet — copy to clipboard in the modal. */
  code?: string;
  /** Fetches full source for copy when `code` is omitted (e.g. large standalone files). */
  codeUrl?: string;
  /**
   * Card cover framing:
   * - `cover` default fill
   * - `center` contain + centered (Warpbnb search)
   * - `site` 0.8× sheet flush to bottom with L/T/R matte
   */
  frame?: "cover" | "center" | "site";
  /** Matte behind a `site` / `center` frame (left, top, right). */
  matte?: string;
};

/** Design Engineering — component / surface / site cards. Click opens a detail modal. */
export const ENG_COMPONENTS: EngComponent[] = [
  {
    id: "club-nyc",
    title: "Club NYC",
    kind: "Multiplayer Game",
    body: "A multiplayer browser game set in Manhattan. Meet friends in Times Square, make pizzas at 99¢ Slice and earn coins to furnish your apartment.",
    tools: [
      { name: "Claude Code", logo: "/all-logos/claude.webp", href: "https://claude.com/product/claude-code" },
      { name: "Codex", logo: "/all-logos/codex.png", href: "https://openai.com/codex/" },
      { name: "Higgsfield", logo: "/all-logos/higgsfield.png", href: "https://higgsfield.ai/" },
      { name: "Cursor", logo: "/all-logos/cursor-2.png", href: "https://cursor.com/" },
      { name: "Railway", logo: "/all-logos/railway.png", href: "https://railway.com/" },
      { name: "Resend API", logo: "/all-logos/resend.png", href: "https://resend.com/docs/api-reference/introduction" },
    ],
    shade: "#0b1835",
    thumb: "/club-nyc/thumbs/preview.jpg",
    cardVideo: "/club-nyc/thumbs/preview.mp4",
    src: "/club-nyc/walkthrough.mp4",
    video: true,
    frame: "cover",
    href: "https://playclubnyc.com/play",
    hrefLabel: "Play Game",
    stack: ["TypeScript", "Vite", "WebSockets", "SQLite"],
    content: [
      {
        id: "club-nyc-overview",
        type: "text",
        monoTitle: true,
        title: "Overview",
        body: "I built Club NYC around the chance encounters that make New York feel small. Start dancing in Times Square and other players can join in. Get a big enough crowd and the billboards dance along.",
      },
      {
        id: "club-nyc-impact",
        type: "text",
        monoTitle: true,
        title: "Impact",
        body: "Players can explore the city solo before signing up. Saving a character gives them a place to come back to, with a wardrobe, an apartment to decorate and a guestbook friends can sign.",
      },
      {
        id: "club-nyc-process",
        type: "text",
        monoTitle: true,
        title: "Process breakdown",
        body: "I traced objects in each illustration with SAM 2 so a hot dog cart can glow under the cursor and characters can walk around it. A Node.js server on Railway keeps players in sync over WebSockets. I used the Resend API for sign-in codes and launch emails.",
      },
    ],
  },
  {
    id: "ds",
    tools: [
      { name: "npm", logo: "/all-logos/npm.png?v=cf01fda6", href: "https://www.npmjs.com/" },
      { name: "shadcn/ui", logo: "/all-logos/shadcn.png", href: "https://ui.shadcn.com/" },
      { name: "Cursor", logo: "/all-logos/cursor-2.png", href: "https://cursor.com/" },
    ],
    title: "Shift Design System",
    content: [
      {
        id: "shift-system-process",
        type: "text",
        monoTitle: true,
        title: "Overview",
        body: "I used Cursor and the shadcn MCP to spin up our own Zeroheight-themed site in a few days. Shift is now hosted as an npm package on our GitHub.",
      },
      {
        id: "shift-system-impact",
        type: "text",
        monoTitle: true,
        title: "Impact",
        body: "Product managers and the rest of the product team use it for rapid experimentation, prototyping, and zero-to-one ideas. Engineers use it for agentic development, so it is adopted across the company. It is built for people and for models: human-friendly, LLM-friendly, and agent-readable. It is more than a component library. Agentic skills in the system power the harness behind our creative workflow.",
      },
    ],
    kind: "npm package",
    body: "Tokens, components, and patterns wired for both humans and LLM-aware workflows.",
    src: "/toolbox/grid/shift-design-system.mp4",
    video: true,
    thumb: "/toolbox/thumbs/shift-design-system.jpg?v=2",
    shade: "#282828",
    stack: ["Next.js", "Design tokens", "LLM tooling"],
    note: "Surface preview from the Toolbox case study: Shift Design System 2.0.",
  },
  {
    id: "the-dive",
    title: "The Dive",
    kind: "3D Web App",
    body: "Pilot a submersible through the Dive Club podcast archive. Meet guests on a sunlit reef and find Dive Radio episodes on salvaged monitors around a shipwreck.",
    tools: [
      { name: "Three.js", logo: "/all-logos/threejs.webp", href: "https://threejs.org/" },
      { name: "Claude Code", logo: "/all-logos/claude.webp", href: "https://claude.com/product/claude-code" },
      { name: "Vercel", logo: "/all-logos/vercel.png", href: "https://vercel.com/" },
    ],
    shade: "#063e50",
    thumb: "/the-dive/thumbs/preview.jpg",
    src: "/the-dive/thumbs/preview.mp4",
    video: true,
    frame: "cover",
    href: "https://the-dive-beta.vercel.app/",
    hrefLabel: "Take the Dive",
    embedUrl: "https://the-dive-beta.vercel.app/?s=13",
    desktopEmbedOnly: true,
    stack: ["Three.js", "TypeScript", "WebGL", "Vite"],
    content: [
      {
        id: "the-dive-overview",
        type: "text",
        monoTitle: true,
        title: "Overview",
        body: "I used depth as a timeline. The newest interviews float just below the surface in glass spheres. Hover over a guest to preview a clip. Click the sphere and the sub’s robotic arm reaches out as the episode opens.",
      },
      {
        id: "the-dive-impact",
        type: "text",
        monoTitle: true,
        title: "Impact",
        body: "Listeners can drift through the reef until a face catches their eye or open the guest list to jump straight to an interview. The sub keeps track of who they’ve met between visits.",
      },
      {
        id: "the-dive-process",
        type: "text",
        monoTitle: true,
        title: "Process breakdown",
        body: "I built the underwater world in Three.js and mapped scrolling to a curved path through four ocean zones. The sonar plots nearby episodes as you move. On slower devices, the scene draws fewer fish and corals to keep the controls responsive.",
      },
    ],
  },
  {
    id: "shift-playground",
    tools: [
      { name: "Cursor", logo: "/all-logos/cursor-2.png", href: "https://cursor.com/" },
      { name: "Mobbin MCP", logo: "/all-logos/mobbin.png", href: "https://mobbin.com/mcp" },
    ],
    title: "Shift Playground",
    kind: "Prototyping Sandbox",
    body: "A live component lab for the Shift Design System. Tweak tabs, buttons, sliders, and more across dark and light modes.",
    shade: "#282828",
    thumb: "/shift-playground/thumbs/work-cover.jpg",
    src: "/shift-playground/playground.mp4",
    video: true,
    href: "https://design-playground-virid.vercel.app/",
    hrefLabel: "View Playground",
    embedUrl: "https://design-playground-virid.vercel.app/",
    frame: "cover",
    stack: ["React", "Design tokens", "Component lab"],
    note: "Interactive playground for the Shift Design System: pick a component, tweak its props, and preview in real time.",
  },
  {
    id: "buckme",
    title: "BuckMe",
    kind: "Gifting App",
    body: "Turn a gift idea and a budget into a card for the group chat. Friends can promise to chip in or send a note you unwrap.",
    tools: [
      { name: "Playwright", logo: "/all-logos/playwright.svg", href: "https://playwright.dev/" },
      { name: "Vercel", logo: "/all-logos/vercel.png", href: "https://vercel.com/" },
    ],
    shade: "#2f2431",
    thumb: "/buckme/thumbs/preview.jpg",
    src: "/buckme/thumbs/preview.mp4",
    video: true,
    frame: "cover",
    href: "https://buckme.gift/",
    hrefLabel: "Open App",
    stack: ["JavaScript", "Canvas 2D", "Web Share API"],
    content: [
      {
        id: "buckme-overview",
        type: "text",
        monoTitle: true,
        title: "Overview",
        body: "I built BuckMe for the moment someone asks, “What do you want for your birthday?” Pick a gift, add a shopping link or ask for a contribution. For Secret Santa, the group can pass one phone around to draw names.",
      },
      {
        id: "buckme-impact",
        type: "text",
        monoTitle: true,
        title: "Impact",
        body: "One link lets both people take part without installing an app or creating an account. Friends arrange the gift or payment themselves, and a wrapped reply keeps the surprise intact until it’s opened.",
      },
      {
        id: "buckme-process",
        type: "text",
        monoTitle: true,
        title: "Process breakdown",
        body: "I put the occasion in the link path and the personal details in the URL fragment. That lets a chat app show the right preview while the browser builds the full card. I used Canvas to export a PNG and Playwright to test the exchange in Chrome and WebKit.",
      },
    ],
  },
  {
    id: "gta6-map",
    title: "GTA 6 Interactive Map",
    kind: "3D Web App",
    body: "An unofficial map inspired by GTA 6. Explore real U.S. cities in 3D and compare Vice City landmarks with their counterparts in Miami.",
    tools: [
      { name: "Claude Code", logo: "/all-logos/claude.webp", href: "https://claude.com/product/claude-code" },
      { name: "Mapbox", logo: "/all-logos/mapbox.png", href: "https://www.mapbox.com/" },
      { name: "Vercel", logo: "/all-logos/vercel.png", href: "https://vercel.com/" },
    ],
    shade: "#141b33",
    thumb: "/gta6-map/thumbs/preview.jpg",
    src: "/gta6-map/thumbs/preview.mp4",
    video: true,
    frame: "cover",
    href: "https://www.gta6map.tech/map#12.6/25.7750/-80.1900/-24/42",
    hrefLabel: "Open Map",
    embedUrl: "https://www.gta6map.tech/map#12.6/25.7750/-80.1900/-24/42",
    desktopEmbedOnly: true,
    stack: ["React", "TypeScript", "Mapbox GL JS", "OpenStreetMap"],
    content: [
      {
        id: "gta6-map-overview",
        type: "text",
        monoTitle: true,
        title: "Overview",
        body: "I wanted to explore my own city through the pause menu of an open-world game. As you zoom in, the camera tilts toward the streets and the cursor snaps to nearby places. A small, north-facing map keeps you oriented as you rotate the view.",
      },
      {
        id: "gta6-map-impact",
        type: "text",
        monoTitle: true,
        title: "Impact",
        body: "Search for Sahara Arena or Kaseya Center and you’ll land on the same spot. Switch between the game and a photo of the real arena, then open the address in Google Maps for directions.",
      },
      {
        id: "gta6-map-process",
        type: "text",
        monoTitle: true,
        title: "Process breakdown",
        body: "I built the map in React and Mapbox GL JS with places and building outlines from OpenStreetMap. I matched GTADB’s GTA VI landmarks to existing pins so each location could show both names and both views without crowding the map.",
      },
    ],
  },
  {
    id: "walkity-site",
    tools: [
      { name: "Lottie", logo: "/all-logos/lottie.jpg", href: "https://lottiefiles.com/" },
      { name: "Cursor", logo: "/all-logos/cursor-2.png", href: "https://cursor.com/" },
    ],
    title: "Walkity",
    kind: "Marketing Landing Page",
    body: "Brand strategy and landing page from scratch, with accessibility at the center, shipped as a live marketing site.",
    shade: "#1a1a1a",
    thumb: "/walkity/thumbs/hero-preview.jpg",
    src: "/walkity/thumbs/hero-preview.mp4",
    video: true,
    href: "https://walkity.vercel.app/",
    embedUrl: "https://walkity.vercel.app/",
    frame: "site",
    matte: "#D6E8F7",
    stack: ["Next.js", "Vercel", "Brand system"],
  },
  {
    id: "windfall",
    tools: [{ name: "Claude Code", logo: "/all-logos/claude.webp", href: "https://claude.com/product/claude-code" }],
    title: "Windfall",
    kind: "macOS App",
    body: "Autumn leaves drift onto your Mac desktop, one at a time. When the pile gets deep, a leaf blower sends them over the edge.",
    shade: "#898d7b",
    thumb: "/windfall/thumbs/preview.jpg?v=4",
    src: "/windfall/thumbs/preview.mp4?v=4",
    video: true,
    href: "https://windfall-phi.vercel.app/",
    embedUrl: "https://windfall-phi.vercel.app/",
    content: [
      {
        id: "windfall-overview",
        type: "text",
        monoTitle: true,
        title: "Overview",
        body: "Windfall is a small seasonal app for macOS. All autumn it drifts maple, oak, birch and ginkgo leaves onto the desktop, one at a time. When the pile gets deep, ⌥⌘L brings out the leaf blower to clear it.",
      },
      {
        id: "windfall-impact",
        type: "text",
        monoTitle: true,
        title: "Impact",
        body: "A bit of seasonal delight that lives where people spend their day, and a test of how much character a tiny, single-purpose utility can carry.",
      },
      {
        id: "windfall-process",
        type: "text",
        monoTitle: true,
        title: "Process breakdown",
        body: "The landing page doubles as the demo: a recreated Mac desktop where leaves fall on a canvas and pressing and holding fires up the blower, with its sound synthesized live through the Web Audio API. The whole page runs on about 50 KB of vanilla JavaScript, split into a scene, a leaf simulation and hand-drawn leaf art.",
      },
    ],
    frame: "cover",
    stack: ["macOS", "Canvas 2D", "Web Audio API"],
  },
  {
    id: "bot-cottage",
    tools: [
      { name: "Claude Code", logo: "/all-logos/claude.webp", href: "https://claude.com/product/claude-code" },
      { name: "Three.js", logo: "/all-logos/threejs.webp", href: "https://threejs.org/" },
    ],
    title: "Bot Cottage",
    kind: "3D Character Studio",
    body: "A studio for eight AI-tool mascots. Swap expressions and poses, restyle colors and materials, and export a PNG.",
    shade: "#f3f2ee",
    thumb: "/bot-cottage/thumbs/preview.jpg?v=4",
    src: "/bot-cottage/thumbs/preview.mp4?v=4",
    video: true,
    href: "https://bot-cottage.vercel.app/",
    hrefLabel: "Open Studio",
    embedUrl: "https://bot-cottage.vercel.app/",
    content: [
      {
        id: "bot-cottage-overview",
        type: "text",
        monoTitle: true,
        title: "Overview",
        body: "Bot Cottage is home to a cast of mascots for the AI tools I use every day: Grok, Claude Code, Meta and ChatGPT. Pick a character, cycle through ten expressions and six poses, tune gloss, glow, fur and motion, then copy the config or save a PNG. A lineup, a character sheet and Blender renders show the whole cast together.",
      },
      {
        id: "bot-cottage-impact",
        type: "text",
        monoTitle: true,
        title: "Impact",
        body: "A reusable mascot kit: consistent characters that can be posed, recolored and exported in seconds for decks, docs and posts, without opening a 3D tool.",
      },
      {
        id: "bot-cottage-process",
        type: "text",
        monoTitle: true,
        title: "Process breakdown",
        body: "The characters are built in Blender from a Python script, and every expression is a shape key. The models load into a vanilla Three.js scene bundled with Vite, so expressions blend live in the browser instead of swapping baked frames.",
      },
    ],
    frame: "cover",
    stack: ["Three.js", "Blender", "Vite"],
  },
  {
    id: "f1-sim",
    tools: [
      { name: "Claude Code", logo: "/all-logos/claude.webp", href: "https://claude.com/product/claude-code" },
      { name: "Sketchfab", logo: "/all-logos/sketchfab.png", href: "https://sketchfab.com/" },
      { name: "Grok Bot", logo: "/all-logos/grokbot.webp", href: "https://grok.com/" },
      { name: "Three.js", logo: "/all-logos/threejs.webp", href: "https://threejs.org/" },
    ],
    title: "Apex F1",
    kind: "3D Racing Game",
    body: "Play the 2026 Chinese Grand Prix in Shanghai, make race decisions, and ask why each one mattered.",
    shade: "#141414",
    thumb: "/f1-sim/thumbs/apex-preview.jpg",
    src: "/f1-sim/thumbs/apex-preview.mp4",
    video: true,
    href: "https://f1-apex-simulator.vercel.app/",
    hrefLabel: "Play Game",
    embedUrl: "https://f1-apex-simulator.vercel.app/",
    content: [
      {
        id: "apex-process",
        type: "text",
        monoTitle: true,
        title: "Process breakdown",
        body: "Apex F1 started with licensed Sketchfab models of the Shanghai circuit and seven F1 cars, compressed with gltf-transform from ~600 MB to 23 MB for the web. With Claude Code, I generated a script to fit the racing line to the model’s painted boundaries and validated it against the real 5451 m lap length, landing within 2%. Claude Code handled the deterministic race engine in Three.js / React Three Fiber and the OpenF1 integration, while I directed the playable circuits and drivers, race decisions, quiz, predictions, and Explain Mode for newcomers. I verified the implementation with Vitest and Playwright, then tested it in the browser to catch the bugs automated checks missed.",
      },
    ],
    frame: "cover",
    stack: ["Next.js", "Vercel", "3D Racing Game"],
  },
  {
    id: "warpbnb-site",
    explorationsHref: "https://nextgendesigner.substack.com/p/reimagining-airbnb-for-time-travel",
    explorationsLabel: "View Process Breakdown",
    content: [
      { id: "warp-process", type: "text", monoTitle: true, title: "Process breakdown", body: "I took Warpbnb from Figma to code with Magicpath and Cursor, using Storybook to refine components and Claude Code to shape the copy. Nano Banana and Luma powered the imagery; Higgsfield and ElevenLabs brought the commercial to life. Built solo in two weeks, with hands-on curation guiding every step.", },
      { id: "warp-storybook", type: "video", plainMedia: true, src: "/warpbnb/archive/storybook.mp4", poster: "/warpbnb/archive/thumbs/storybook.jpg", caption: "Every component in isolation, all variants, all states." },
      { id: "warp-figma", type: "video", plainMedia: true, src: "/warpbnb/archive/figma-screens.mp4", poster: "/warpbnb/archive/thumbs/figma-screens.jpg", caption: "Screens drawn out the traditional way before pushing to MagicPath." },
      { id: "warp-icons", type: "image", plainMedia: true, src: "/warpbnb/archive/icons.png", alt: "Warpbnb icon explorations", caption: "The better-icons skill helped me match 64+ amenities to the right icons without a single manual instruction." },
      { id: "warp-rive", type: "video", plainMedia: true, src: "/warpbnb/archive/rive.mp4", caption: "Warpbnb’s logo animation, built in Rive, with eyes that follow the cursor." },
      { id: "warp-prompts", type: "image", plainMedia: true, src: "/warpbnb/archive/prompt-arch.png", alt: "Prompt architecture for Warpbnb", caption: "The prompt architecture I drafted for each listing before touching any image generation tool." },
      { id: "warp-automation", type: "image", plainMedia: true, src: "/warpbnb/archive/automation-fail.webp", alt: "An automation failure during the build", caption: "What happens when you try to automate image generation without oversight and setting guardrails." },
      { id: "warp-voiceover", type: "image", plainMedia: true, src: "/warpbnb/archive/voiceover.png", alt: "Voiceover workflow for Warpbnb", caption: "The voiceover script in ElevenLabs, with phonetic spelling and emphasis marks included." },
      { id: "warp-commercial", type: "image", plainMedia: true, src: "/warpbnb/archive/commercial.png", alt: "Commercial explorations in Higgsfield", caption: "The full commercial pipeline in Higgsfield, showing all the video generations that went into the final cut." },
    ],
    tools: [
      { name: "MagicPath", logo: "/all-logos/magicpath.png", href: "https://www.magicpath.ai/" },
      { name: "Storybook", logo: "/all-logos/storybook.png", href: "https://storybook.js.org/" },
      { name: "Cursor", logo: "/all-logos/cursor-2.png", href: "https://cursor.com/" },
      { name: "Reve", logo: "/all-logos/reve-2.png", href: "https://www.reve.com/" },
      { name: "Rive", logo: "/all-logos/rive.jpeg", href: "https://rive.app/" },
      { name: "ElevenLabs", logo: "/all-logos/elevenlabs.png", href: "https://elevenlabs.io/" },
      { name: "Higgsfield", logo: "/all-logos/higgsfield.png", href: "https://higgsfield.ai/" },
    ],
    title: "Warpbnb",
    kind: "Side Project",
    body: "Full-stack fictional product site covering design, code, motion, and commercial.",
    shade: "#2b2b2b",
    thumb: "/warpbnb/thumbs/site-desktop.jpg?v=2",
    src: "/warpbnb/thumbs/site-desktop.jpg?v=2",
    href: "https://www.warpbnb.com/",
    embedUrl: "https://www.warpbnb.com/",
    frame: "site",
    matte: "#FFE4EE",
    stack: ["Next.js", "Framer Motion", "Full-stack"],
  },
  {
    id: "keytag-3d",
    tools: [{ name: "Claude Code", logo: "/all-logos/claude.webp", href: "https://claude.com/product/claude-code" }],
    title: "Key Tracker 3D",
    kind: "3D Model",
    body: "Interactive 3D model of Ikon's key tracker tag. Rotate, zoom, and edit the tag ID live.",
    shade: "#050e1d",
    thumb: "/keytag/thumbs/work-cover.jpg",
    src: "/keytag/thumbnail.mp4",
    video: true,
    embedUrl: "/keytag/embed.html",
    content: [
      {
        id: "keytag-tools",
        type: "text",
        monoTitle: true,
        title: "Tools",
        body: "three.js, Canvas 2D, a custom QR encoder, Node for the build, Python and OpenCV for measurement and scan verification.",
      },
    ],
    frame: "cover",
    stack: ["Three.js", "WebGL", "QR generation"],
    note: "A constantly rotating 3D key tracker tag with live QR code updates.",
  },
];
