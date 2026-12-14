"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useId,
} from "react";
import { motion, useReducedMotion } from "framer-motion";
import posthog from "posthog-js";
import {
  LINKABLE_CASE_STUDIES,
  isVisualCraft,
  type CaseMedia,
  type MediaBlock,
} from "@/lib/caseStudies";
import { caseHeroProps } from "@/lib/caseHero";
import { boldRuns } from "@/lib/richText";
import { CaseHero, MetadataList, PrimaryButton, onAccent } from "@/components/case-hero";
import CommentFieldStates from "@/components/pathai/CommentFieldStates";
import RegionEdgeCases from "@/components/pathai/region-edge-cases/RegionEdgeCases";
import PathAICaseStudyPanel from "@/components/pathai/PathAICaseStudyPanel";
import CaseStudyPanel from "@/components/CaseStudyPanel";
import BigBasketCaseStudy from "@/components/bigbasket/BigBasketCaseStudy";
import ToolboxProductJourney from "@/components/toolbox/ToolboxProductJourney";
import LotAgeRangeEmbed from "@/components/toolbox/LotAgeRangeEmbed";
import MoreProjects from "@/components/MoreProjects";
import ChapterVideo from "@/components/ChapterVideo";
import DeferredVideo from "@/components/DeferredVideo";
import ShowreelLaunch from "@/components/ShowreelLaunch";
import DeferredImage from "@/components/DeferredImage";
import Rise from "@/components/Rise";
import CopyEmailButton from "@/components/CopyEmailButton";
import { WORK_FIT_CTA } from "@/lib/letter";
import { HoverLinkPreview } from "@/components/ui/hover-link-preview";
import { PATHAI_PRESS_URL, websiteLinkPreview } from "@/lib/websiteLinkPreviews";

// /toolbox/hero.mp4 -> /toolbox/thumbs/hero.jpg
// /warpbnb/archive/topaz.mp4 -> /warpbnb/archive/thumbs/topaz.jpg
function posterFor(src: string): string | undefined {
  const m = src.match(/^\/(.+)\/([^/]+)\.mp4$/);
  return m ? `/${m[1]}/thumbs/${m[2]}.jpg` : undefined;
}

function youtubeEmbedSrc(src: string): string | undefined {
  const m = src.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/,
  );
  return m ? `https://www.youtube.com/embed/${m[1]}` : undefined;
}

// Fills its (positioned, overflow-hidden) parent with the real asset, if any.
function MediaFill({
  media,
  interactiveVideo = false,
  priority = false,
}: {
  media?: CaseMedia;
  interactiveVideo?: boolean;
  priority?: boolean;
}) {
  if (!media?.src) return null;
  if (media.chapters?.length) {
    return <ChapterVideo src={media.src} poster={posterFor(media.src)} chapters={media.chapters} />;
  }
  if (media.launchPlayer) {
    return (
      <ShowreelLaunch src={media.src} poster={posterFor(media.src)} />
    );
  }
  if (media.youtube) {
    const embed = youtubeEmbedSrc(media.src);
    if (!embed) return null;
    return (
      <iframe
        className="csFill csYoutube"
        src={embed}
        title="YouTube video"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
      />
    );
  }

  const contain = media.fit === "contain";
  const stretch = media.fit === "fill";
  const fillClass =
    "csFill" +
    (contain ? " csFillContain" : "") +
    (stretch ? " csFillStretch" : "");
  const frameStyle: CSSProperties = {
    ...(media.radius != null ? { borderRadius: `${media.radius}px` } : {}),
    ...(media.zoom != null && media.zoom > 1
      ? {
          transform: `translate(${media.zoomShift?.x ?? 0}%, ${media.zoomShift?.y ?? 0}%) scale(${media.zoom})`,
          transformOrigin: `${media.zoomOrigin?.x ?? 50}% ${media.zoomOrigin?.y ?? 50}%`,
        }
      : {}),
  };
  const asset = media.video ? (
    <DeferredVideo
      className={fillClass}
      style={frameStyle}
      src={media.src}
      poster={posterFor(media.src)}
      posterPriority={priority}
      playbackRate={media.playbackRate}
      activation="visible"
      aspectRatio={media.ar}
      floatingControls={interactiveVideo}
      floatingControlPlacement={contain ? "container" : "media"}
    />
  ) : (
    <DeferredImage
      className={fillClass}
      style={frameStyle}
      src={media.src}
      alt=""
      eager={priority}
      fetchPriority={priority ? "high" : undefined}
      sizes="(max-width: 720px) 100vw, (max-width: 1440px) 75vw, 1400px"
    />
  );

  // Contained media sits in a padded stage so object-fit:contain can shrink
  // the frame into the shade — never cover/crop/overflow the outer 3:2 box.
  if (contain) {
    const pad = media.pad;
    const padY = (n?: number) =>
      n != null && n > 0 ? `clamp(1.25rem, 6.5vw, ${n}px)` : "0px";
    const padX = (n?: number) =>
      n != null && n > 0 ? `clamp(0.75rem, 4vw, ${n}px)` : "0px";
    return (
      <div
        className="csMediaStage"
        style={
          {
            "--cs-media-pad-top": padY(pad?.top),
            "--cs-media-pad-bottom": padY(pad?.bottom),
            "--cs-media-pad-left": padX(pad?.left),
            "--cs-media-pad-right": padX(pad?.right),
          } as CSSProperties
        }
      >
        {asset}
      </div>
    );
  }

  // Cover stays cropped, but pulled in so the frame shade reads as white
  // around the subject instead of the subject touching the edges.
  if (media.inset != null && media.inset > 0) {
    const inset = `${media.inset * 100}%`;
    return (
      <div
        className="csMediaInset"
        style={{ top: inset, right: inset, bottom: inset, left: inset }}
      >
        {asset}
      </div>
    );
  }

  return asset;
}

function RevealedMediaFrame({
  className,
  style,
  tabIndex,
  children,
}: {
  className: string;
  style?: CSSProperties;
  tabIndex?: number;
  children: ReactNode;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      style={style}
      tabIndex={tabIndex}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.985, y: 6 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function CaseCaptionTicker({ text }: { text: string }) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [overflowPx, setOverflowPx] = useState(0);
  const overflowing = overflowPx > 1;

  useEffect(() => {
    const container = containerRef.current;
    const label = textRef.current;
    if (!container || !label) return;

    let frame = 0;
    let disposed = false;
    const measure = () => {
      if (disposed) return;
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        setOverflowPx(Math.max(0, label.scrollWidth - container.clientWidth));
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    observer.observe(label);
    measure();
    void document.fonts.ready.then(measure);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [text]);

  return (
    <span
      ref={containerRef}
      className={
        "csMediaHoverCaption" + (overflowing ? " is-overflowing" : "")
      }
      style={
        {
          "--cs-caption-travel": `${-overflowPx}px`,
          "--cs-caption-marquee-duration": `${Math.max(6, overflowPx / 28 + 3)}s`,
        } as CSSProperties
      }
    >
      <span className="csMediaHoverCaptionTrack">
        <span ref={textRef}>{text}</span>
      </span>
    </span>
  );
}

function MediaTile({
  media,
  fill,
  bleed,
  interactiveVideo = false,
}: {
  media: CaseMedia;
  /** Stretch to fill a split-cell instead of locking aspect-ratio. */
  fill?: boolean;
  /** Edge-to-edge — breaks out of the editorial content max-width. */
  bleed?: boolean;
  interactiveVideo?: boolean;
}) {
  const caption = media.caption?.trim();
  return (
    <figure className={"csFigure" + (bleed ? " csFigureBleed" : "")}>
      <RevealedMediaFrame
        className={
          "csMedia" +
          (caption ? " csMediaHover" : "") +
          (fill ? " csMediaFill" : "") +
          (bleed ? " csMediaBleed" : "")
        }
        style={{
          ...(caption ? undefined : { background: media.shade }),
          ...(fill ? undefined : { aspectRatio: media.ar ?? 16 / 9 }),
        }}
        tabIndex={caption && !media.video ? 0 : undefined}
      >
        {caption ? (
          <div
            className="csMediaHoverWrap"
            style={{ background: media.shade }}
          >
            <MediaFill media={media} interactiveVideo={interactiveVideo} />
          </div>
        ) : (
          <MediaFill media={media} interactiveVideo={interactiveVideo} />
        )}
        {caption ? <CaseCaptionTicker text={caption} /> : null}
      </RevealedMediaFrame>
    </figure>
  );
}

function MediaEmbed({ embed }: { embed: MediaBlock & { type: "embed" } }) {
  let content: ReactNode = null;
  if (embed.embed === "pathai-comment-states") {
    content = <CommentFieldStates />;
  }
  if (embed.embed === "pathai-region-edge-cases") {
    content = <RegionEdgeCases />;
  }
  if (embed.embed === "toolbox-lot-age-range") {
    content = <LotAgeRangeEmbed />;
  }
  if (!content) return null;

  const caption = embed.caption?.trim();
  if (!caption) return content;

  return (
    <figure className="csFigure">
      <RevealedMediaFrame
        className="csMedia csMediaHover csMediaEmbedHover"
        style={{ aspectRatio: embed.ar }}
        tabIndex={0}
      >
        <div
          className="csMediaHoverWrap"
          style={{ background: embed.shade }}
        >
          {content}
        </div>
        <CaseCaptionTicker text={caption} />
      </RevealedMediaFrame>
    </figure>
  );
}

function MediaBlocks({
  blocks,
  bare,
  interactiveVideo = false,
}: {
  blocks: MediaBlock[];
  /** Render tiles without an outer stack wrapper (parent supplies the gap). */
  bare?: boolean;
  interactiveVideo?: boolean;
}) {
  const items = blocks.map((block, i) =>
    block.type === "heading" ? (
      <header key={i} className="csFeatureHeading">
        <p>{block.subtitle}</p>
        <h2>{block.title}</h2>
      </header>
    ) : block.type === "full" ? (
      <MediaTile
        key={i}
        media={block.media}
        bleed={block.bleed}
        interactiveVideo={interactiveVideo}
      />
    ) : block.type === "embed" ? (
      <MediaEmbed key={i} embed={block} />
    ) : block.type === "row" ? (
      <div
        key={i}
        className="csMediaRow"
        style={{
          gridTemplateColumns: `repeat(${block.columns ?? block.media.length}, minmax(0, 1fr))`,
        }}
      >
        {block.media.map((media, j) => (
          <MediaTile
            key={j}
            media={media}
            interactiveVideo={interactiveVideo}
          />
        ))}
      </div>
    ) : (
      <div
        key={i}
        className={
          "csMediaSplit" + (block.fillLeft === false ? " csMediaSplitNatural" : "")
        }
        style={
          block.columns
            ? {
                gridTemplateColumns: `${block.columns[0]}fr ${block.columns[1]}fr`,
              }
            : undefined
        }
      >
        <MediaTile
          media={block.left}
          fill={block.fillLeft !== false}
          interactiveVideo={interactiveVideo}
        />
        <div className="csMediaSplitRight">
          {block.right.map((m, j) => (
            <MediaTile key={j} media={m} interactiveVideo={interactiveVideo} />
          ))}
        </div>
      </div>
    ),
  );
  if (bare) return <>{items}</>;
  return <div className="csMediaStack">{items}</div>;
}

/**
 * Editorial media stack: grid-bound tiles stay in the max-width column;
 * `bleed` full blocks render as siblings at 100% width (same as the hero).
 */
function EditorialMediaFlow({
  blocks,
  fallback,
  interactiveVideo = false,
}: {
  blocks?: MediaBlock[];
  fallback: CaseMedia[];
  interactiveVideo?: boolean;
}) {
  if (!blocks?.length) {
    return (
      <div className="csEditorialMedia">
        {fallback.map((media, i) => (
          <MediaTile
            key={i}
            media={media}
            interactiveVideo={interactiveVideo}
          />
        ))}
      </div>
    );
  }

  const segments: (
    | { kind: "grid"; blocks: MediaBlock[]; key: string }
    | { kind: "bleed"; media: CaseMedia; key: string }
  )[] = [];

  let gridBatch: MediaBlock[] = [];
  const flushGrid = (key: string) => {
    if (!gridBatch.length) return;
    segments.push({ kind: "grid", blocks: gridBatch, key });
    gridBatch = [];
  };

  blocks.forEach((block, i) => {
    if (block.type === "full" && block.bleed) {
      flushGrid(`grid-${i}`);
      segments.push({ kind: "bleed", media: block.media, key: `bleed-${i}` });
      return;
    }
    gridBatch.push(block);
  });
  flushGrid("grid-end");

  return (
    <div className="csEditorialMediaFlow">
      {segments.map((seg) =>
        seg.kind === "bleed" ? (
          <div key={seg.key} className="csEditorialBleed">
            <MediaTile
              media={seg.media}
              bleed
              interactiveVideo={interactiveVideo}
            />
          </div>
        ) : (
          <div key={seg.key} className="csEditorialMedia">
            <MediaBlocks
              blocks={seg.blocks}
              bare
              interactiveVideo={interactiveVideo}
            />
          </div>
        ),
      )}
    </div>
  );
}

// Timings lifted from koto.com's DOM:
// - title roll: incoming 333ms cubic-bezier(0,0,0,1), outgoing 133ms cubic-bezier(0.75,0,0.85,1)
// - description/meta: opacity 167ms linear, incoming delayed 333ms
const TITLE_IN = "transform 333ms cubic-bezier(0, 0, 0, 1)";
const TITLE_OUT = "transform 133ms cubic-bezier(0.75, 0, 0.85, 1)";
const DESC_FADE = "opacity 167ms linear";

type Pending = { type: "close"; idx: number };

/** Open detail from Work — jump straight into the case (no morph). */
export type CaseExternalEntry = {
  slug: string;
  onClose: () => void;
  /** When set, “next case” updates the route instead of swapping in place. */
  onNavigate?: (slug: string) => void;
};


type Props = {
  /** When set, skip the case list and open detail from a Work card. */
  externalEntry?: CaseExternalEntry | null;
  /** Editorial edge-to-edge project detail treatment. */
  layout?: "standard" | "editorial";
  /** Render in the continuous Visual Craft reader's shared scroll viewport. */
  flow?: { active: boolean; scrollRef: RefObject<HTMLDivElement | null>; wrapCover: (cover: ReactNode) => ReactNode };

};

function indexForSlug(slug: string): number {
  const idx = LINKABLE_CASE_STUDIES.findIndex((s) => s.slug === slug);
  return idx >= 0 ? idx : 0;
}

/** Renders `[label](url)` inside an impact paragraph. */
function ImpactCopy({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) => {
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (!link) return <span key={i}>{part}</span>;
        if (link[2] === "https://builtbydesigners.com/projects/warpbnb/") {
          return (
            <HoverLinkPreview key={i} href={link[2]}
              {...websiteLinkPreview(link[2])}>
              {link[1]}
            </HoverLinkPreview>
          );
        }
        return (
          <a key={i} href={link[2]} target="_blank" rel="noopener noreferrer">
            {link[1]}
          </a>
        );
      })}
    </>
  );
}

export default function CaseStudies({ externalEntry = null, layout = "standard", flow }: Props) {
  const closerId = useId();
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const chipRef = useRef<HTMLDivElement | null>(null);
  const listScrollRef = useRef<HTMLDivElement | null>(null);
  const detailScrollRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const footerRef = useRef<HTMLDivElement | null>(null);
  const footerTileRef = useRef<HTMLDivElement | null>(null);
  const tileRefs = useRef(new Map<number, HTMLDivElement>());
  const sectionRefs = useRef(new Map<number, HTMLElement>());
  const pendingRef = useRef<Pending | null>(null);
  const externalRef = useRef(externalEntry);
  externalRef.current = externalEntry;
  const startedExternal = useRef(false);

  const initialIdx = externalEntry ? indexForSlug(externalEntry.slug) : 0;

  const [rootH, setRootH] = useState(600);
  const [view, setView] = useState<"list" | "detail">(externalEntry ? "detail" : "list");
  const [active, setActive] = useState(initialIdx);
  const [detailIdx, setDetailIdx] = useState(initialIdx);
  const [listFade, setListFade] = useState(false);
  const [listEntering, setListEntering] = useState(false);
  const [closing, setClosing] = useState(false);
  const [contentIn, setContentIn] = useState(true);
  const [activeSection, setActiveSection] = useState(0);
  const [footerProgress, setFooterProgress] = useState(0);
  const [contactVisible, setContactVisible] = useState(false);
  const [casePanelOpen, setCasePanelOpen] = useState(false);
  const casePanelOpenRef = useRef(false);
  casePanelOpenRef.current = casePanelOpen;

  const viewRef = useRef(view);
  viewRef.current = view;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => setRootH(root.clientHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, []);

  const showDetail = useCallback((idx: number) => {
    setDetailIdx(idx);
    setActive(idx);
    setView("detail");
    setActiveSection(0);
    setFooterProgress(0);
    setContactVisible(false);
    setListFade(false);
    setContentIn(true);
    setCasePanelOpen(false);
    if (!flow) requestAnimationFrame(() => detailScrollRef.current?.scrollTo(0, 0));
  }, [flow]);

  const openCase = useCallback(
    (idx: number, _el?: HTMLElement) => {
      posthog.capture("case_study_opened", {
        case_study_slug: LINKABLE_CASE_STUDIES[idx].slug,
        source: "case_study_gallery",
      });
      showDetail(idx);
    },
    [showDetail],
  );

  // Work → case: open the matching study immediately (no expand morph).
  useLayoutEffect(() => {
    if (!externalEntry || startedExternal.current) return;
    const idx = LINKABLE_CASE_STUDIES.findIndex((s) => s.slug === externalEntry.slug);
    if (idx < 0) {
      externalEntry.onClose();
      return;
    }
    startedExternal.current = true;
    showDetail(idx);
  }, [externalEntry, showDetail]);

  const nextCase = useCallback(() => {
    const nextIdx = (detailIdx + 1) % LINKABLE_CASE_STUDIES.length;
    const entry = externalRef.current;
    if (entry?.onNavigate) {
      entry.onNavigate(LINKABLE_CASE_STUDIES[nextIdx].slug);
      return;
    }
    showDetail(nextIdx);
  }, [detailIdx, showDetail]);

  // Route navigation keeps the current page visible until its replacement
  // mounts. Only the local gallery uses the fade back to its list.
  const closingRef = useRef(false);
  const startClose = useCallback(() => {
    if (viewRef.current !== "detail" || closingRef.current) return;
    const entry = externalRef.current;
    if (entry) {
      entry.onClose();
      return;
    }
    closingRef.current = true;
    setClosing(true);
    pendingRef.current = { type: "close", idx: detailIdx };
    window.setTimeout(() => {
      setView("list");
      setListFade(true);
      setListEntering(true);
      setClosing(false);
      closingRef.current = false;
    }, 190);
  }, [detailIdx]);

  const startCloseRef = useRef(startClose);
  startCloseRef.current = startClose;

  // Once the list mounts hidden, center the source tile, then release the
  // fade/rise in the next tick so the transition actually plays.
  useLayoutEffect(() => {
    const p = pendingRef.current;
    if (view !== "list" || !p || p.type !== "close") return;
    pendingRef.current = null;
    const sc = listScrollRef.current;
    const tile = tileRefs.current.get(p.idx);
    if (sc && tile) {
      sc.scrollTop = Math.max(0, tile.offsetTop - (sc.clientHeight - tile.offsetHeight) / 2);
    }
    setActive(p.idx);
    window.setTimeout(() => {
      setListFade(false);
      setListEntering(false);
    }, 30);
  }, [view]);

  useEffect(() => {
    if (!flow) detailScrollRef.current?.scrollTo(0, 0);
  }, [detailIdx, flow]);

  useEffect(() => {
    const root = detailScrollRef.current;
    const hero = heroRef.current;
    if (flow || view !== "detail" || layout !== "editorial" || !root || !hero) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Only reveal after the cover has passed above the scroll viewport.
        setContactVisible(
          !entry.isIntersecting &&
            entry.boundingClientRect.bottom <= (entry.rootBounds?.top ?? 0),
        );
      },
      { root, threshold: 0 },
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, [view, detailIdx, layout, flow]);

  useEffect(() => {
    if (flow && !flow.active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !casePanelOpenRef.current) startCloseRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flow]);

  const onListScroll = useCallback(() => {
    const sc = listScrollRef.current;
    if (!sc) return;
    const center = sc.scrollTop + sc.clientHeight / 2;
    let idx = -1;
    tileRefs.current.forEach((el, i) => {
      if (el.offsetTop <= center && el.offsetTop + el.offsetHeight > center) idx = i;
    });
    if (idx >= 0) setActive(idx);
  }, []);

  const onDetailScroll = useCallback(() => {
    const sc = detailScrollRef.current;
    if (!sc) return;
    const center = sc.scrollTop + sc.clientHeight / 2;
    let idx = 0;
    sectionRefs.current.forEach((el, i) => {
      if (el.offsetTop <= center) idx = Math.max(idx, i);
    });
    setActiveSection(idx);
    const f = footerRef.current;
    if (f) {
      const p = (sc.scrollTop + sc.clientHeight - f.offsetTop) / f.offsetHeight;
      setFooterProgress(Math.min(1, Math.max(0, p)));
    }
  }, []);

  // Custom "VIEW CASE" cursor chip, driven outside React state.
  const onMouseMove = useCallback((e: React.MouseEvent) => {
    const chip = chipRef.current;
    const root = rootRef.current;
    if (!chip || !root) return;
    const over = (e.target as HTMLElement).closest?.("[data-view-cursor]");
    if (over) {
      const rr = root.getBoundingClientRect();
      chip.style.opacity = "1";
      chip.style.transform = `translate(${e.clientX - rr.left}px, ${e.clientY - rr.top}px) translate(-50%, -50%)`;
    } else {
      chip.style.opacity = "0";
    }
  }, []);

  const study = LINKABLE_CASE_STUDIES[detailIdx];
  const pathaiHasCaseStudy = study.slug === "pathai" && layout === "editorial";
  const bigbasketHasCaseStudy = study.slug === "bigbasket" && layout === "editorial";
  const toolboxHasProductJourney = study.slug === "toolbox" && layout === "editorial";
  const walkityMovesCta = study.slug === "walkity" && layout === "editorial";
  const toolboxMovesCta = study.slug === "toolbox" && layout === "editorial";
  const metadataCta =
    layout === "editorial" &&
    (walkityMovesCta ||
      toolboxMovesCta ||
      Boolean(study.commercialUrl) ||
      Boolean(study.processUrl));
  const studyCloser: {
    prompt: string;
    label: string;
    href?: string;
  } | null = toolboxHasProductJourney
    ? {
        prompt: "Want to learn more about how I shaped Toolbox and helped Ikon evolve?",
        label: "Read My Journey",
      }
    : pathaiHasCaseStudy
      ? {
          prompt:
            "Learn how I navigated an unfamiliar clinical domain and shipped Region Comments.",
          label: "Read Case Study",
        }
      : bigbasketHasCaseStudy
        ? {
            prompt:
              "Read the thought process behind building the Melon design system.",
            label: "Read Case Study",
          }
        : study.slug === "warpbnb" && layout === "editorial" && study.processUrl
          ? {
              prompt:
                "Want to see how I used AI to take Warpbnb from an idea to a shipped product in under 2 weeks?",
              label: "Read Process Breakdown",
              href: study.processUrl,
            }
          : null;
  const next = LINKABLE_CASE_STUDIES[(detailIdx + 1) % LINKABLE_CASE_STUDIES.length];

  const fromWork = !!externalEntry;
  const editorial = layout === "editorial";
  const overview = study.description;
  const heroProps = caseHeroProps(study);
  const {
    meta: heroMeta,
    metaTags: heroMetaTags,
    description: _heroDescription,
    ctaHref: overviewCtaHref,
    ctaLabel: overviewCtaLabel,
    accent: overviewAccent,
    ...heroOnly
  } = heroProps;
  const overviewCtaStyle: (CSSProperties & Record<string, string>) | undefined = overviewAccent
    ? {
        ["--ch-accent"]: overviewAccent,
        ["--ch-on-accent"]: onAccent(overviewAccent) ?? "#ffffff",
      }
    : undefined;
  // Systems Thinking (Ikon PM) studies keep highlight labels in Overview gray —
  // brand green is reserved for the CTA, not Context / Approach / Outcome.
  const brandHighlightLabels = study.inWorkGrid !== false;
  // Those studies also run Context / Approach / Outcome under the artifact,
  // so the image leads and the write-up follows.
  const highlightsAfterMedia = study.inWorkGrid === false;

  const highlightsSection = study.highlights?.length ? (
    <section
      className={
        "csEditorialHighlights csFade" +
        (highlightsAfterMedia ? " csEditorialHighlightsBelow" : "") +
        (contentIn ? " in" : "")
      }
    >
      {study.highlights.map((h) => (
        <div key={h.label} className="csEditorialHighlight">
          <span
            className="csEditorialHighlightLabel"
            style={
              brandHighlightLabels && overviewAccent
                ? { color: overviewAccent }
                : undefined
            }
          >
            {h.label}
          </span>
          <p>{h.body}</p>
        </div>
      ))}
    </section>
  ) : null;

  const impactSection = study.impact ? (
    <section
      className={
        "csEditorialImpact csFade" +
        (isVisualCraft(study) ? " csEditorialImpactVisual" : "") +
        (contentIn ? " in" : "")
      }
      style={
        overviewAccent
          ? ({ ["--ch-accent"]: overviewAccent } as CSSProperties)
          : undefined
      }
    >
      <span>{study.impactLabel ?? "Impact"}</span>
      <p>
        {boldRuns(study.impact).map((run, i) =>
          run.bold ? (
            <strong key={i}>{run.text}</strong>
          ) : (
            <ImpactCopy key={i} text={run.text} />
          ),
        )}
      </p>
    </section>
  ) : null;

  return (
    <div
      ref={rootRef}
      className={
        "csRoot" +
        (fromWork ? " csFromWork" : "") +
        (fromWork && view === "detail" ? " csFromWorkSolid" : "")
      }
      onMouseMove={onMouseMove}
    >
      {fromWork && view === "list" && <div className="csWorkScrim" aria-hidden />}

      {view === "list" && !fromWork && (
        <div
          ref={listScrollRef}
          className={"csList" + (listFade ? " faded" : "") + (listEntering ? " entering" : "")}
          onScroll={onListScroll}
        >
          <div className="csListInner">
            <div className="csPanel" style={{ height: rootH }}>
              <div className="csBrand">
                Mayank Kinger<span className="csDot">.</span>
              </div>
              <p className="csBio">
                I’m a product designer and builder specializing in complex B2B systems,
                turning fragmented tools into cohesive, scalable product experiences
                through strategy, craft, and code.
              </p>
              <div className="csWorkBlock">
                <div className="csTitleMask">
                  {LINKABLE_CASE_STUDIES.map((s, i) => (
                    <div
                      key={s.slug}
                      className="csTitleLayer"
                      style={{
                        position: i === 0 ? "relative" : "absolute",
                        transform: `translateY(${i < active ? -100 : i > active ? 100 : 0}%)`,
                        transition: i === active ? TITLE_IN : TITLE_OUT,
                      }}
                    >
                      {s.title}
                    </div>
                  ))}
                </div>
                <div className="csDescWrap">
                  {LINKABLE_CASE_STUDIES.map((s, i) => (
                    <div
                      key={s.slug}
                      className="csDescLayer"
                      style={{
                        opacity: i === active ? 1 : 0,
                        transition: DESC_FADE,
                        transitionDelay: i === active ? "333ms" : "0ms",
                      }}
                    >
                      <p className="csDesc">{s.description}</p>
                      <div className="csMeta">
                        <div className="csThumb" style={{ background: s.shade }} />
                        <div>
                          <div className="csTagline">{s.tagline}</div>
                          <div className="csYear">
                            {s.year}, {s.category.toUpperCase()}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="csTiles">
              {LINKABLE_CASE_STUDIES.map((s, i) => (
                <div
                  key={s.slug}
                  ref={(el) => {
                    if (el) tileRefs.current.set(i, el);
                    else tileRefs.current.delete(i);
                  }}
                  data-view-cursor
                  className="csTile"
                  style={{ background: s.shade }}
                  onClick={(e) => openCase(i, e.currentTarget)}
                >
                  <MediaFill media={s.hero} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {view === "detail" && (
        <div
          ref={detailScrollRef}
          className={(flow ? "csDetailFlow" : "csDetail") + (closing ? " closing" : "")}
          onScroll={onDetailScroll}
        >
          <div className={"csDetailInner" + (editorial ? " csEditorialDetail" : "")}>
            {editorial ? (
              <div className="csEditorialContent">
                {(flow?.wrapCover ?? ((cover: ReactNode) => cover))(<div ref={heroRef} className="csCover csCoverInset" data-project-hero={study.slug}>
                  <CaseHero
                    {...heroOnly}
                    media={{
                      ...heroOnly.media,
                      interactiveVideo: isVisualCraft(study),
                    }}
                    accent={overviewAccent}
                    className="csCaseHero"
                    back={flow ? undefined : { label: "Back", onClick: startClose }}
                    headerAction={
                      !flow && isVisualCraft(study) ? (
                        <div
                          className="csContactReveal"
                          data-visible={contactVisible}
                          inert={!contactVisible}
                          aria-hidden={!contactVisible}
                        >
                          <CopyEmailButton
                            email={WORK_FIT_CTA.email}
                            label={WORK_FIT_CTA.contactLabel}
                            copiedLabel="Email copied"
                            className="chContactButton"
                          />
                        </div>
                      ) : undefined
                    }
                  />
                  <button
                    type="button"
                    className="csCoverScroll"
                    aria-label="Scroll to project overview"
                    onClick={() => {
                      const scroller = flow?.scrollRef.current ?? detailScrollRef.current;
                      const cover = heroRef.current?.closest<HTMLElement>(".craftCoverRunway") ?? heroRef.current;
                      if (!scroller || !cover) return;
                      scroller.scrollTo({
                        top: scroller.scrollTop + cover.getBoundingClientRect().bottom - scroller.getBoundingClientRect().top + 1,
                        behavior: reduceMotion ? "instant" : "smooth",
                      });
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>)}

                <section
                  className={
                    "csEditorialIntro csFade" +
                    (isVisualCraft(study) ? " csEditorialIntroVisual" : "") +
                    (contentIn ? " in" : "")
                  }
                  style={
                    overviewAccent
                      ? ({ ["--ch-accent"]: overviewAccent } as CSSProperties)
                      : undefined
                  }
                >
                  <div className="csEditorialOverview">
                    <span>Overview</span>
                    <p>{overview}</p>
                    {isVisualCraft(study) ? impactSection : null}
                    {overviewCtaHref && !metadataCta ? (
                      <div className="csEditorialCta" style={overviewCtaStyle}>
                        <PrimaryButton href={overviewCtaHref}>
                          {overviewCtaLabel ?? "View Website"}
                        </PrimaryButton>
                        {study.commercialUrl ? (
                          <PrimaryButton
                            href={study.commercialUrl}
                            className="csEditorialCtaSecondary"
                          >
                            Watch Commercial
                          </PrimaryButton>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                  {heroMeta?.length || heroMetaTags?.values.length ? (
                    <div className="csEditorialMetadata">
                      <MetadataList items={heroMeta ?? []} tags={heroMetaTags} />
                      {metadataCta && overviewCtaHref ? (
                        <div
                          className={
                            "csEditorialCta csEditorialMetadataCta" +
                            (study.slug === "warpbnb" ? " csWarpbnbMetadataCta" : "") +
                            (toolboxMovesCta ? " csToolboxMetadataCta" : "")
                          }
                          style={overviewCtaStyle}
                        >
                          {toolboxHasProductJourney ? (
                            <button
                              type="button"
                              className="csCaseStudyOpen csCaseStudyOpenAccent"
                              aria-haspopup="dialog"
                              onClick={() => setCasePanelOpen(true)}
                            >
                              Read My Journey
                              <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-2H2z" />
                                <path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-2h7z" />
                              </svg>
                            </button>
                          ) : null}
                          <PrimaryButton href={overviewCtaHref}>
                            {overviewCtaLabel ?? "View Website"}
                          </PrimaryButton>
                          {study.commercialUrl || study.processUrl ? (
                            <div className="csEditorialMetadataCtaSecondary">
                              {study.commercialUrl ? (
                                <PrimaryButton
                                  href={study.commercialUrl}
                                  className="csEditorialCtaSecondary"
                                >
                                  Watch Commercial
                                </PrimaryButton>
                              ) : null}
                              {study.processUrl ? (
                                <PrimaryButton
                                  href={study.processUrl}
                                  className="csEditorialCtaSecondary"
                                  icon={
                                    <svg
                                      width="16"
                                      height="16"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="1.8"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    >
                                      <path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-2H2z" />
                                      <path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-2h7z" />
                                    </svg>
                                  }
                                >
                                  Read Process Breakdown
                                </PrimaryButton>
                              ) : null}
                            </div>
                          ) : null}
                        </div>
                      ) : null}
                      {pathaiHasCaseStudy || bigbasketHasCaseStudy ? (
                        <>
                          <button
                            type="button"
                            className="csCaseStudyOpen csCaseStudyOpenAccent"
                            aria-haspopup="dialog"
                            onClick={() => setCasePanelOpen(true)}
                          >
                            Read Case Study
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-2H2z" />
                              <path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-2h7z" />
                            </svg>
                          </button>
                          {pathaiHasCaseStudy ? <HoverLinkPreview
                            className="csCaseStudyOpen csPressReleaseOpen"
                            href={PATHAI_PRESS_URL}
                            {...websiteLinkPreview(PATHAI_PRESS_URL)}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            View Press Release
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M7 17 17 7" />
                              <path d="M7 7h10v10" />
                            </svg>
                          </HoverLinkPreview> : null}
                        </>
                      ) : null}
                    </div>
                  ) : null}
                </section>

                <div className={"csFade" + (contentIn ? " in" : "")}>
                  <EditorialMediaFlow
                    blocks={study.mediaBlocks}
                    fallback={study.sections.flatMap((sec) => sec.media)}
                    interactiveVideo={isVisualCraft(study)}
                  />
                </div>

                {highlightsAfterMedia ? highlightsSection : null}

                {!isVisualCraft(study) ? impactSection : null}

                {studyCloser ? (
                  <section
                    className={"csStudyCloser csFade" + (contentIn ? " in" : "")}
                    style={overviewCtaStyle}
                    aria-labelledby={closerId}
                  >
                    <div className="csStudyCloserCopy">
                      <h2 id={closerId}>{studyCloser.prompt}</h2>
                    </div>
                    {studyCloser.href ? (
                      <a
                        className="csCaseStudyOpen"
                        href={studyCloser.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {studyCloser.label}
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-2H2z" />
                          <path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-2h7z" />
                        </svg>
                      </a>
                    ) : (
                      <button
                        type="button"
                        className="csCaseStudyOpen csCaseStudyOpenAccent"
                        aria-haspopup="dialog"
                        onClick={() => setCasePanelOpen(true)}
                      >
                        {studyCloser.label}
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-2H2z" />
                          <path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-2h7z" />
                        </svg>
                      </button>
                    )}
                  </section>
                ) : null}

                {isVisualCraft(study) && !flow ? (
                  <div className={"csFade" + (contentIn ? " in" : "")}>
                    <MoreProjects currentSlug={study.slug} />
                  </div>
                ) : null}

              </div>
            ) : <>
            <div className="csPanel csDetailPanel" style={{ height: rootH }}>
              <button
                className={"csBack csFade" + (contentIn ? " in" : "")}
                onClick={startClose}
                type="button"
                aria-label="Back"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                  <path
                    d="M10 3.5 5.5 8l4.5 4.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="backLabel">Back</span>
              </button>
              <div className="csDetailHead">
                <Rise show={contentIn} delay={0}>
                  <div
                    className={
                      "csDetailTitle" +
                      (study.highlights ? " csDetailTitleCesare" : "")
                    }
                  >
                    {study.tagline}
                  </div>
                </Rise>
                {study.highlights ? (
                  <div className="csHighlights">
                    {study.highlights.map((h, i) => (
                      <Rise key={h.label} show={contentIn} delay={80 + i * 70}>
                        <div className="csHighlight">
                          <div
                            className="csHighlightLabel"
                            style={
                              study.accent
                                ? { color: study.accent }
                                : undefined
                            }
                          >
                            {h.label}
                          </div>
                          <p className="csHighlightBody">{h.body}</p>
                        </div>
                      </Rise>
                    ))}
                  </div>
                ) : (
                  <>
                    <Rise show={contentIn} delay={70}>
                      <div className="csDetailSub">{study.tagline}</div>
                    </Rise>
                    <Rise show={contentIn} delay={120}>
                      <div className="csDetailYear mono">
                        {study.category.toUpperCase()} · {study.year}
                      </div>
                    </Rise>
                    <nav className="csNav">
                      {study.sections.map((sec, i) => (
                        <Rise key={sec.nav} show={contentIn} delay={240 + i * 50}>
                          <div
                            className={
                              "csNavItem" + (i === activeSection ? " on" : "")
                            }
                          >
                            {sec.nav}
                          </div>
                        </Rise>
                      ))}
                    </nav>
                  </>
                )}
                {study.websiteUrl && (
                  <Rise
                    show={contentIn}
                    delay={
                      study.highlights
                        ? 80 + study.highlights.length * 70 + 40
                        : 320
                    }
                  >
                    <HoverLinkPreview
                      className="csWebsiteCta"
                      href={study.websiteUrl}
                      {...websiteLinkPreview(study.websiteUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={
                        study.accent
                          ? { backgroundColor: study.accent }
                          : undefined
                      }
                    >
                      View Website
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          d="M7 17 17 7M7 7h10v10"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </HoverLinkPreview>
                  </Rise>
                )}
              </div>
            </div>
            <div className="csContent">
              {study.mediaOnly ? (
                <div className={"csMediaRail csFade" + (contentIn ? " in" : "")}>
                  <div
                    ref={heroRef}
                    className="csHero"
                    style={{
                      background: study.hero?.shade ?? study.shade,
                      aspectRatio: study.hero?.ar ?? 16 / 9,
                    }}
                  >
                    <MediaFill media={study.hero} priority />
                  </div>
                  {study.mediaBlocks?.length ? (
                    <MediaBlocks blocks={study.mediaBlocks} bare />
                  ) : (
                    study.sections
                      .flatMap((sec) => sec.media)
                      .map((m, j) => <MediaTile key={j} media={m} />)
                  )}
                  <div
                    ref={footerRef}
                    className="csFooter"
                    style={{ height: Math.round(rootH * 0.94) }}
                  >
                    <div
                      ref={footerTileRef}
                      data-view-cursor
                      className="csNextTile"
                      style={{
                        background: next.shade,
                        transform: `scale(${0.5 + 0.5 * footerProgress})`,
                      }}
                      onClick={nextCase}
                    >
                      <MediaFill media={next.hero} />
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div
                    ref={heroRef}
                    className="csHero"
                    style={{
                      background: study.hero?.shade ?? study.shade,
                      aspectRatio: study.hero?.ar ?? 16 / 9,
                    }}
                  >
                    <MediaFill media={study.hero} priority />
                  </div>
                  <div className={"csFade" + (contentIn ? " in" : "")}>
                    {study.sections.map((sec, i) => (
                      <section
                        key={sec.nav}
                        ref={(el) => {
                          if (el) sectionRefs.current.set(i, el);
                          else sectionRefs.current.delete(i);
                        }}
                        className="csSection"
                      >
                        {sec.heading && (
                          <h3 className="csHeading">{sec.heading}</h3>
                        )}
                        {sec.body.map((p, k) => (
                          <p key={k} className="csBody">
                            {p}
                          </p>
                        ))}
                        {sec.media.map((m, j) => (
                          <figure key={j} className="csFigure">
                            <RevealedMediaFrame
                              className="csMedia"
                              style={{
                                background: m.shade,
                                aspectRatio: m.ar ?? 16 / 9,
                              }}
                            >
                              <MediaFill media={m} />
                            </RevealedMediaFrame>
                            {m.caption && (
                              <figcaption className="csCaption mono">
                                {m.caption}
                              </figcaption>
                            )}
                          </figure>
                        ))}
                      </section>
                    ))}
                    <div
                      ref={footerRef}
                      className="csFooter"
                      style={{ height: Math.round(rootH * 0.94) }}
                    >
                      <div className="csNextLabel mono">NEXT UP</div>
                      <div
                        className={
                          "csNextText" + (footerProgress > 0.2 ? " in" : "")
                        }
                      >
                        <div className="csDetailTitle">{next.title}</div>
                        <div className="csDetailTagline">{next.tagline}</div>
                      </div>
                      <button
                        className="csViewAll mono"
                        onClick={startClose}
                        type="button"
                      >
                        [ VIEW ALL PROJECTS ]{" "}
                        <span>({LINKABLE_CASE_STUDIES.length})</span>
                      </button>
                      <div
                        ref={footerTileRef}
                        data-view-cursor
                        className="csNextTile"
                        style={{
                          background: next.shade,
                          transform: `scale(${0.5 + 0.5 * footerProgress})`,
                        }}
                        onClick={nextCase}
                      >
                        <MediaFill media={next.hero} />
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
            </>}
          </div>
        </div>
      )}

      {view === "detail" && pathaiHasCaseStudy && casePanelOpen && !closing ? (
        <PathAICaseStudyPanel onClose={() => setCasePanelOpen(false)} />
      ) : null}
      {view === "detail" && bigbasketHasCaseStudy && casePanelOpen && !closing ? (
        <CaseStudyPanel title="BigBasket case study" onClose={() => setCasePanelOpen(false)}>
          <BigBasketCaseStudy />
        </CaseStudyPanel>
      ) : null}
      {view === "detail" && toolboxHasProductJourney && casePanelOpen && !closing ? (
        <CaseStudyPanel title="Toolbox project background" onClose={() => setCasePanelOpen(false)}>
          <ToolboxProductJourney />
        </CaseStudyPanel>
      ) : null}

      <div ref={chipRef} className="csCursorChip mono">
        ↗ VIEW CASE
      </div>
    </div>
  );
}
