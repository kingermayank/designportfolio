"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import DeferredVideo from "@/components/DeferredVideo";
import type { EngComponent } from "@/lib/workLenses";

type Props = {
  item: EngComponent;
  onClose: () => void;
};

function MediaCaption({ text }: { text: string }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const caption = ref.current;
    if (!caption) return;
    const measure = () => caption.parentElement?.style.setProperty(
      "--eng-caption-height", `${Math.max(24, caption.offsetHeight)}px`,
    );
    const observer = new ResizeObserver(measure);
    observer.observe(caption);
    measure();
    return () => observer.disconnect();
  }, [text]);

  return <figcaption ref={ref} className="engMediaCaption">{text}</figcaption>;
}

const OPEN_MS = 500;
const CLOSE_MS = 500;
const subscribeToClient = () => () => {};

export default function EngDetailModal({ item, onClose }: Props) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef(false);
  const onCloseRef = useRef(onClose);
  const mounted = useSyncExternalStore(
    subscribeToClient,
    () => true,
    () => false,
  );
  const [closing, setClosing] = useState(false);
  const [open, setOpen] = useState(false);
  const visitHref = item.href;
  const visitLabel = item.title.replace(/\.com$/i, "");
  const visitActionLabel = item.hrefLabel || "View Website";

  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onCloseRef.current();
      return;
    }
    closingRef.current = true;
    setClosing(true);
    window.setTimeout(() => onCloseRef.current(), CLOSE_MS);
  }, []);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!mounted) return;
    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => setOpen(true));
    });
    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
    };
  }, [mounted]);

  useEffect(() => {
    if (!mounted) return;
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    if (sheetRef.current) sheetRef.current.scrollTop = 0;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        requestClose();
      }
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      prev?.focus?.({ preventScroll: true });
    };
  }, [mounted, requestClose]);

  const onDialogKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab") return;
    const root = e.currentTarget;
    const focusables = root.querySelectorAll<HTMLElement>(
      'button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])',
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  if (!mounted) return null;

  return createPortal(
    <div
      className={"sysOverlay engDetailOverlay" + (open && !closing ? " is-open" : "")}
      role="presentation"
      style={
        {
          "--sys-dur": `${OPEN_MS}ms`,
          "--sys-ease": "cubic-bezier(0.15, 0, 0.3, 1)",
        } as CSSProperties
      }
    >
      <button
        type="button"
        className="sysOverlayScrim"
        aria-label="Close dialog"
        onClick={requestClose}
      />
      <div
        className="sysOverlayStage"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={onDialogKeyDown}
      >
        <button
          ref={closeRef}
          type="button"
          className="sysOverlayClose engDetailClose"
          onClick={requestClose}
          aria-label="Close"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M1.5 1.5l9 9M10.5 1.5l-9 9" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </button>
        <div
          ref={sheetRef}
          className="sysOverlaySheet engModal engDetailSheet"
        >
          <header className="engModalHead">
            <div className="engModalHeadText">
              <p className="engModalKind">{item.kind}</p>
              <div className="engModalTitleRow">
                <h2 id={titleId} className="engModalTitle">
                  {item.title}
                </h2>
                <div className="engModalActions">
                  {item.explorationsHref ? (
                    <a className="engModalCta engModalCtaSecondary" href={item.explorationsHref} target="_blank" rel="noopener noreferrer">
                      {item.explorationsLabel || "View explorations"}
                    </a>
                  ) : null}
                  {visitHref ? (
                    <a
                      className="engModalCta"
                      href={visitHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${visitActionLabel}: ${visitLabel}`}
                    >
                      {visitActionLabel}
                      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M7 17 17 7M7 7h10v10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </a>
                  ) : null}
                </div>
              </div>
              {item.tools && item.tools.length > 0 ? (
                <ul className="sysOverlayTags engModalStack" aria-label="Tools used">
                  {item.tools.map((tool) => (
                    <li key={tool.name}>
                      <a href={tool.href} target="_blank" rel="noopener noreferrer" aria-label={`${tool.name} website (opens in a new tab)`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img className="engModalToolIcon" src={tool.logo} alt="" width="16" height="16" />
                        {tool.name}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </header>

          <div className="engModalBody">
            <div className="engModalStage" style={{ background: item.shade }}>
              <DeferredVideo
                className="engModalMedia"
                src={item.src}
                poster={item.thumb}
                activation="eager"
              />
            </div>

            {item.body ? (
              <div className={"engModalMeta" + (item.content?.length ? "" : " is-last")}>
                <div className="engModalMetaCopy">
                  <p className="engModalLead">{item.body}</p>
                </div>
              </div>
            ) : null}
            {item.content?.map((block) => (
              <section id={block.id} className={"engModalContentSection" + (block.monoTitle ? " engModalProcessSection" : "") + (block.plainMedia ? " engModalMediaSection" : "")} key={block.id}>
                {block.title ? (
                  <h3 className={block.monoTitle ? "sysOverlaySectionLabel" : "engModalContentTitle"}>{block.title}</h3>
                ) : null}
                {block.type === "text" ? (
                  <p className={block.monoTitle ? "sysOverlaySectionBody" : "engModalContentText"}>{block.body}</p>
                ) : (
                  <figure
                    className={"engModalContentFigure" + (block.plainMedia && block.caption ? " engMediaHover" : "")}
                    tabIndex={block.type === "image" && block.caption ? 0 : undefined}
                  >
                    <div className="engMediaCrop">
                      {block.type === "image" ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img className="engModalContentImage" src={block.src} alt={block.alt} loading="lazy" />
                      ) : block.plainMedia ? (
                        <DeferredVideo className="engModalContentVideo" src={block.src} poster={block.poster} activation="eager" floatingControls />
                      ) : (
                        <video className="engModalContentVideo" src={block.src} poster={block.poster} controls playsInline preload="metadata" />
                      )}
                    </div>
                    {block.caption && (block.plainMedia
                      ? <MediaCaption text={block.caption} />
                      : <figcaption className="engModalNote">{block.caption}</figcaption>
                    )}
                  </figure>
                )}
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
