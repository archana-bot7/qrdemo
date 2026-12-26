import { useEffect, useRef, useState } from "react";
import { Flame } from "lucide-react";

const TOTAL_FRAMES = 120;
const FRAME_WIDTH = 1024;
const FRAME_HEIGHT = 576;

type StoryPhase = "assembled" | "exploding" | "inspect" | "reassembling" | "served";

const PHASE_COPY: Record<StoryPhase, { eyebrow: string; heading: string; note: string }> = {
  assembled: {
    eyebrow: "Inside every bowl",
    heading: "Steaming Himalayan craft.",
    note: "Scroll slowly to unpack every authentic layer.",
  },
  exploding: {
    eyebrow: "Layer by layer",
    heading: "Every ingredient revealed.",
    note: "Chili oil, fresh herbs, crisp veg, wheat noodles & golden broth.",
  },
  inspect: {
    eyebrow: "Anatomy of flavour",
    heading: "Seven traditions in balance.",
    note: "Keep scrolling to bring everything smoothly back into the bowl.",
  },
  reassembling: {
    eyebrow: "Coming together",
    heading: "Returning to the warm broth.",
    note: "Freshly layered right before it reaches your table.",
  },
  served: {
    eyebrow: "Ready to serve",
    heading: "Warm, balanced, authentic.",
    note: "Prepared fresh to order from our Nepali kitchen.",
  },
};

function frameUrl(index: number) {
  return `/noodle-frames/frame_${String(index + 1).padStart(3, "0")}.webp`;
}

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function resolvePhase(p: number): StoryPhase {
  if (p < 0.12) return "assembled";
  if (p < 0.34) return "exploding";
  if (p < 0.62) return "inspect";
  if (p < 0.88) return "reassembling";
  return "served";
}

function findNearestLoaded(frames: Array<HTMLImageElement | null>, targetIdx: number): HTMLImageElement | null {
  const exact = frames[targetIdx];
  if (exact) return exact;
  for (let dist = 1; dist < TOTAL_FRAMES; dist++) {
    const prev = targetIdx - dist;
    if (prev >= 0 && frames[prev]) return frames[prev] ?? null;
    const next = targetIdx + dist;
    if (next < TOTAL_FRAMES && frames[next]) return frames[next] ?? null;
  }
  return null;
}

export function NoodleExplodedShowcase() {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<StoryPhase>("assembled");
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const lastPhaseRef = useRef<StoryPhase>("assembled");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setIsReducedMotion(true);
      setPhase("inspect");
      lastPhaseRef.current = "inspect";
      return;
    }

    const track = trackRef.current;
    const canvas = canvasRef.current;
    if (!track || !canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let disposed = false;
    const loadedFrames: Array<HTMLImageElement | null> = Array.from({ length: TOTAL_FRAMES }, () => null);

    let targetProgress = 0;
    let smoothProgress = 0;
    let lastDrawKey = -1;
    let rafId = 0;
    let lastFrameTime = performance.now();

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const displayW = canvas.clientWidth || FRAME_WIDTH;
      const targetW = Math.min(Math.round(displayW * dpr), FRAME_WIDTH * 1.5);
      const targetH = Math.round(targetW * (FRAME_HEIGHT / FRAME_WIDTH));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        lastDrawKey = -1;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
    };

    const drawProgress = (progress: number, force = false) => {
      const f = clamp(progress) * (TOTAL_FRAMES - 1);
      const idxA = Math.floor(f);
      const idxB = Math.min(TOTAL_FRAMES - 1, idxA + 1);
      const frac = f - idxA;
      const drawKey = Math.round(f * 20);

      if (!force && drawKey === lastDrawKey) return;

      const imgA = loadedFrames[idxA];
      const imgB = loadedFrames[idxB];

      if (imgA && imgB && idxA !== idxB && frac > 0.03) {
        ctx.globalAlpha = 1;
        ctx.drawImage(imgA, 0, 0, canvas.width, canvas.height);
        ctx.globalAlpha = frac;
        ctx.drawImage(imgB, 0, 0, canvas.width, canvas.height);
        ctx.globalAlpha = 1;
        lastDrawKey = drawKey;
        return;
      }

      const fallback = imgA ?? findNearestLoaded(loadedFrames, idxA);
      if (fallback) {
        ctx.globalAlpha = 1;
        ctx.drawImage(fallback, 0, 0, canvas.width, canvas.height);
        lastDrawKey = drawKey;
      }
    };

    const updatePhase = (p: number) => {
      const nextPhase = resolvePhase(p);
      if (nextPhase !== lastPhaseRef.current) {
        lastPhaseRef.current = nextPhase;
        setPhase(nextPhase);
      }
    };

    const animate = (now: number) => {
      rafId = 0;
      if (disposed) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
      lastFrameTime = now;

      const factor = 1 - Math.exp(-dt * 11.5);
      smoothProgress += (targetProgress - smoothProgress) * factor;

      if (Math.abs(targetProgress - smoothProgress) < 0.00025) {
        smoothProgress = targetProgress;
      }

      drawProgress(smoothProgress);
      updatePhase(smoothProgress);

      if (Math.abs(targetProgress - smoothProgress) >= 0.00025) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    const scheduleAnimate = () => {
      if (!rafId && !disposed) {
        lastFrameTime = performance.now();
        rafId = window.requestAnimationFrame(animate);
      }
    };

    const readScrollTarget = () => {
      const rect = track.getBoundingClientRect();
      const headerOffset = window.innerWidth <= 640 ? 64 : 76;
      const totalScroll = Math.max(1, track.offsetHeight - (window.innerHeight - headerOffset));
      targetProgress = clamp((headerOffset - rect.top) / totalScroll);
      scheduleAnimate();
    };

    const handleResize = () => {
      syncCanvasSize();
      readScrollTarget();
      drawProgress(smoothProgress, true);
    };

    const loadOrder: number[] = [0];
    for (let i = 8; i < TOTAL_FRAMES; i += 8) loadOrder.push(i);
    if (loadOrder[loadOrder.length - 1] !== TOTAL_FRAMES - 1) loadOrder.push(TOTAL_FRAMES - 1);
    const seen = new Set(loadOrder);
    for (let i = 0; i < TOTAL_FRAMES; i++) {
      if (!seen.has(i)) loadOrder.push(i);
    }

    let cursor = 0;
    const loadOne = (idx: number) =>
      new Promise<void>((resolve) => {
        if (disposed) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = "async";
        img.src = frameUrl(idx);
        const finalize = () => {
          if (disposed) {
            resolve();
            return;
          }
          loadedFrames[idx] = img;
          if (idx === 0 || Math.abs(idx - smoothProgress * (TOTAL_FRAMES - 1)) < 2) {
            drawProgress(smoothProgress, true);
          }
          resolve();
        };
        img.onload = () => {
          if (typeof img.decode === "function") {
            img.decode().then(finalize, finalize);
          } else {
            finalize();
          }
        };
        img.onerror = () => resolve();
      });

    const pump = async () => {
      const BATCH = 6;
      await loadOne(loadOrder[0] ?? 0);
      cursor = 1;
      const workers = Array.from({ length: BATCH }, async () => {
        while (!disposed && cursor < loadOrder.length) {
          const nextIdx = loadOrder[cursor++];
          if (nextIdx !== undefined) {
            await loadOne(nextIdx);
          }
        }
      });
      await Promise.all(workers);
    };

    syncCanvasSize();
    const initialRect = track.getBoundingClientRect();
    const initialOffset = window.innerWidth <= 640 ? 64 : 76;
    const initialTotal = Math.max(1, track.offsetHeight - (window.innerHeight - initialOffset));
    targetProgress = clamp((initialOffset - initialRect.top) / initialTotal);
    smoothProgress = targetProgress;
    updatePhase(smoothProgress);

    void pump();
    window.addEventListener("scroll", readScrollTarget, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      disposed = true;
      window.removeEventListener("scroll", readScrollTarget);
      window.removeEventListener("resize", handleResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const copy = PHASE_COPY[phase];

  return (
    <section
      className={`noodle-video-track${isReducedMotion ? " is-reduced" : ""}`}
      ref={trackRef}
      aria-label="Authentic Himalayan noodle bowl exploded view animation"
    >
      <div className="noodle-video-stage">
        <div className="noodle-video-frame-wrap">
          {isReducedMotion ? (
            <img
              className="noodle-video-canvas"
              src="/noodle-frames/frame_045.webp"
              alt="Exploded view of an authentic Himalayan noodle bowl showing chili oil, fresh herbs, aromatics, sliced vegetables, wheat noodles, and rich broth"
              width={FRAME_WIDTH}
              height={FRAME_HEIGHT}
            />
          ) : (
            <canvas
              ref={canvasRef}
              className="noodle-video-canvas"
              width={FRAME_WIDTH}
              height={FRAME_HEIGHT}
              role="img"
              aria-label="Scroll-driven exploded view animation of a steaming Himalayan noodle bowl"
            />
          )}
          <div className="noodle-video-vignette" aria-hidden="true" />
        </div>

        <header className="noodle-video-header">
          <p className="noodle-video-eyebrow">
            <Flame size={13} aria-hidden="true" />
            {copy.eyebrow}
          </p>
          <h2>{copy.heading}</h2>
          <p className="noodle-video-note">{copy.note}</p>
        </header>
      </div>
    </section>
  );
}
