import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Coffee, Plus } from "lucide-react";
import type { Dish } from "../lib/restaurant";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80";

interface CoffeePourSectionProps {
  dishes: Dish[];
  onSelectDish: (dish: Dish) => void;
}

export function CoffeePourSection({ dishes, onSelectDish }: CoffeePourSectionProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [pourProgress, setPourProgress] = useState(0.28);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setPourProgress(0.85);
      return;
    }

    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(1, rect.height - window.innerHeight * 0.55);
      const scrolled = Math.max(0, -rect.top + window.innerHeight * 0.25);
      const ratio = Math.min(1, Math.max(0.22, scrolled / totalScrollable));
      setPourProgress(Number(ratio.toFixed(3)));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [dishes.length]);

  const fillPercent = Math.round(pourProgress * 100);

  return (
    <div
      className="coffee-pour-section"
      ref={sectionRef}
      style={{ "--pour-progress": pourProgress } as CSSProperties}
    >
      <div className="coffee-pour-banner">
        <div className="coffee-pour-copy">
          <span className="coffee-pour-eyebrow">
            <Coffee size={14} aria-hidden="true" />
            Pour-Over & Espresso Bar
          </span>
          <h2>Brewed slow, poured fresh.</h2>
          <p>Scroll to pour your cup — from rich single-shot espresso to velvety matcha and mocha.</p>
        </div>

        <div className="coffee-pour-visual" aria-hidden="true">
          <svg viewBox="0 0 140 130" className="coffee-pour-svg">
            <defs>
              <linearGradient id="coffeeStreamGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d39652" />
                <stop offset="100%" stopColor="#5c2c16" />
              </linearGradient>
              <linearGradient id="coffeeFillGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#c78344" />
                <stop offset="28%" stopColor="#6f361a" />
                <stop offset="100%" stopColor="#3c1b0c" />
              </linearGradient>
              <clipPath id="cupInnerClip">
                <path d="M40 62 L96 62 L90 108 Q89 114 82 114 L54 114 Q47 114 46 108 Z" />
              </clipPath>
            </defs>

            <path
              d="M16 14 L52 14 Q64 14 68 25 L68 30"
              fill="none"
              stroke="#fff4e8"
              strokeWidth="5"
              strokeLinecap="round"
            />

            <line
              x1="68"
              y1="30"
              x2="68"
              y2={62 + (1 - pourProgress) * 44}
              stroke="url(#coffeeStreamGrad)"
              strokeWidth={2.5 + pourProgress * 2.5}
              strokeLinecap="round"
              className="coffee-stream-line"
            />

            <path
              d="M55 52 Q52 44 56 38"
              fill="none"
              stroke="rgba(255,244,232,0.5)"
              strokeWidth="1.8"
              strokeLinecap="round"
              className="coffee-steam coffee-steam-1"
            />
            <path
              d="M80 50 Q84 42 79 36"
              fill="none"
              stroke="rgba(255,244,232,0.45)"
              strokeWidth="1.8"
              strokeLinecap="round"
              className="coffee-steam coffee-steam-2"
            />

            <g clipPath="url(#cupInnerClip)">
              <rect
                x="38"
                y={114 - pourProgress * 50}
                width="62"
                height={pourProgress * 54}
                fill="url(#coffeeFillGrad)"
              />
              <ellipse
                cx="68"
                cy={114 - pourProgress * 50}
                rx="28"
                ry="3.5"
                fill="#e2aa6b"
                opacity="0.85"
              />
            </g>

            <path
              d="M40 62 L96 62 L90 108 Q89 114 82 114 L54 114 Q47 114 46 108 Z"
              fill="none"
              stroke="#fff4e8"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M95 70 Q110 70 110 84 Q110 96 92 96"
              fill="none"
              stroke="#fff4e8"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <ellipse cx="68" cy="118" rx="34" ry="3.5" fill="rgba(255,244,232,0.22)" />
          </svg>
          <span className="coffee-pour-meter">{fillPercent}% poured</span>
        </div>

        <div className="coffee-pour-progress-track" aria-hidden="true">
          <div className="coffee-pour-progress-fill" />
        </div>
      </div>

      <div className="dish-grid coffee-pour-grid">
        {dishes.map((dish, index) => {
          const dishImage = dish.image ?? FALLBACK_IMAGE;

          return (
            <article
              className="dish-card coffee-pour-card"
              key={dish.id}
              data-reveal=""
              style={{ "--reveal-delay": `${Math.min(index * 70, 280)}ms` } as CSSProperties}
            >
              <button
                className="dish-image-button"
                type="button"
                onClick={() => onSelectDish(dish)}
                aria-label={`View ${dish.name}`}
              >
                <img
                  className="dish-image-backdrop"
                  src={dishImage}
                  alt=""
                  aria-hidden="true"
                  loading={index > 3 ? "lazy" : "eager"}
                  decoding="async"
                />
                <img
                  className="dish-image-main"
                  src={dishImage}
                  alt=""
                  loading={index > 3 ? "lazy" : "eager"}
                  decoding="async"
                />
              </button>
              <div className="dish-card-body">
                <div className="dish-card-header">
                  <span className="dish-category-tag">Coffee Bar</span>
                  <button
                    className="dish-name"
                    type="button"
                    onClick={() => onSelectDish(dish)}
                  >
                    {dish.name}
                  </button>
                </div>
                <div className="dish-card-bottom">
                  <span className="dish-price">
                    Rs. {dish.price}
                    <small>{dish.portions.length > 1 ? " / single" : ""}</small>
                  </span>
                  <button
                    className="icon-button add-button"
                    type="button"
                    onClick={() => onSelectDish(dish)}
                    aria-label={`Add ${dish.name} to an order`}
                  >
                    <Plus size={18} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

