import { ArrowRight, Heart, Leaf, Sparkles, Utensils } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, type CSSProperties } from "react";
import { dishes } from "../lib/restaurant";
import { useReveal } from "../lib/useReveal";
import { NoodleExplodedShowcase } from "../components/NoodleExplodedShowcase";

export const Route = createFileRoute("/")({
  component: HomePage,
});

const SIGNATURE_IDS = ["chicken-tawa", "sekuwa", "chicken-biryani"] as const;

function HomePage() {
  const mainRef = useRef<HTMLElement>(null);
  useReveal(mainRef);

  const signatureDishes = SIGNATURE_IDS
    .map((id) => dishes.find((d) => d.id === id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    let rafId = 0;

    const updateParallax = () => {
      rafId = 0;
      const el = mainRef.current;
      if (!el) return;
      const y = Math.min(window.scrollY, 640);
      el.style.setProperty("--scroll-y", String(y));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <main className="home-main" ref={mainRef}>
      <section className="hero">
        <div className="hero-bg" aria-hidden="true" />
        <MandalaWatermark className="hero-mandala" />
        <div className="hero-inner content-width">
          <p className="eyebrow eyebrow-light hero-stagger-1">
            <span className="namaste-badge" lang="ne">नमस्ते</span>
            Rooted in tradition. Served with love.
          </p>
          <h1 className="hero-stagger-2">uchi</h1>
          <p className="hero-tagline hero-stagger-3">A taste of home.</p>
          <p className="hero-copy hero-stagger-4">
            From the heart of the Himalayas to your table.
            <br />
            Honest Nepali flavours, made to bring us together.
          </p>
          <div className="hero-actions hero-stagger-5">
            <Link className="button button-primary hallmark-btn" to="/menu">
              <Utensils size={16} aria-hidden="true" />
              Browse menu &amp; order
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link className="button button-green hallmark-btn" to="/dashboard">
              <Leaf size={16} aria-hidden="true" />
              Kitchen dashboard
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <div className="dhaka-border" aria-hidden="true" />

      <section className="hospitality-strip" aria-label="Our hospitality">
        <div className="content-width hospitality-items">
          <span data-reveal=""><Utensils aria-hidden="true" /> Authentic Nepali kitchen</span>
          <span data-reveal="" style={{ "--reveal-delay": "80ms" } as CSSProperties}>
            <Leaf aria-hidden="true" /> Freshly prepared, always
          </span>
          <span data-reveal="" style={{ "--reveal-delay": "160ms" } as CSSProperties}>
            <Heart aria-hidden="true" /> A little taste of home
          </span>
        </div>
      </section>

      <section className="welcome-section content-width">
        <div className="welcome-image-frame" data-reveal="">
          <div className="diyo-glow" aria-hidden="true" />
          <img
            className="welcome-image"
            src="/featured-nepali-dish.png"
            alt="A traditional Nepali thali meal served with rice, curry and fresh sides"
            decoding="async"
          />
          <span className="welcome-hallmark-tag">
            <Sparkles size={12} aria-hidden="true" />
            Traditional Thali
          </span>
        </div>
        <div className="welcome-copy" data-reveal="" style={{ "--reveal-delay": "100ms" } as CSSProperties}>
          <p className="eyebrow">Welcome to our table</p>
          <h2>A little Nepal.<br />A lot of heart.</h2>
          <p>
            The warmth of a shared table. The aroma of familiar spices. Every
            plate carries a little of the place we call home.
          </p>
          <div className="welcome-actions">
            <Link className="button button-primary hallmark-btn welcome-action" to="/menu">
              Explore full menu <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link className="button button-outline welcome-action" to="/orders">
              My orders
            </Link>
          </div>
        </div>
      </section>

      <NoodleExplodedShowcase />

      {signatureDishes.length > 0 && (
        <section className="signature-section content-width" aria-label="Signature dishes">
          <div className="signature-header" data-reveal="">
            <div>
              <p className="eyebrow">From our kitchen</p>
              <h2>Signature favourites</h2>
            </div>
            <Link className="signature-all-link" to="/menu">
              View all {dishes.length} dishes <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <div className="signature-grid">
            {signatureDishes.map((dish, index) => (
              <Link
                className="signature-card"
                to="/menu"
                key={dish.id}
                data-reveal=""
                style={{ "--reveal-delay": `${index * 80}ms` } as CSSProperties}
              >
                <div className="signature-image-box">
                  <img
                    className="dish-image-backdrop"
                    src={dish.image ?? "/featured-nepali-dish.png"}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                  />
                  <img
                    className="dish-image-main"
                    src={dish.image ?? "/featured-nepali-dish.png"}
                    alt={dish.name}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="signature-card-body">
                  <span className="dish-category-tag">{dish.category}</span>
                  <h3>{dish.name}</h3>
                  <span className="signature-price">Rs. {dish.price}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

function MandalaWatermark({ className }: { className?: string }) {
  return (
    <svg
      className={`nepali-mandala ${className ?? ""}`}
      viewBox="0 0 200 200"
      aria-hidden="true"
    >
      <g fill="none" stroke="currentColor" strokeWidth="0.9">
        <circle cx="100" cy="100" r="92" strokeDasharray="4 4" />
        <circle cx="100" cy="100" r="76" />
        <circle cx="100" cy="100" r="56" strokeDasharray="2 3" />
        <circle cx="100" cy="100" r="34" />
        <circle cx="100" cy="100" r="14" />
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = i * 30;
          return (
            <g key={i} transform={`rotate(${angle} 100 100)`}>
              <path d="M100 8 Q110 26 100 44 Q90 26 100 8 Z" />
              <path d="M100 44 Q106 56 100 66 Q94 56 100 44 Z" />
              <line x1="100" y1="66" x2="100" y2="86" />
            </g>
          );
        })}
      </g>
    </svg>
  );
}
