import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { BookOpen, ChevronLeft, ChevronRight, LayoutGrid, Leaf, Plus, Sparkles } from "lucide-react";
import type { Dish } from "../lib/restaurant";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80";

interface MenuBookFlipProps {
  dishes: Dish[];
  onSelectDish: (dish: Dish) => void;
  onSwitchToGrid: () => void;
}

export function MenuBookFlip({ dishes, onSelectDish, onSwitchToGrid }: MenuBookFlipProps) {
  const [isSinglePage, setIsSinglePage] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [flipDirection, setFlipDirection] = useState<"next" | "prev" | null>(null);
  const touchStartX = useRef<number | null>(null);
  const flipTimerRef = useRef<number | null>(null);

  const totalPages = Math.max(1, dishes.length);
  const safeIndex = Math.min(pageIndex, totalPages - 1);
  const currentDish = dishes[safeIndex];

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 860px)");
    const sync = () => setIsSinglePage(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    setPageIndex((prev) => Math.min(prev, Math.max(0, dishes.length - 1)));
  }, [dishes.length]);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
    };
  }, []);

  const triggerFlip = useCallback(
    (nextIndex: number, direction: "next" | "prev") => {
      if (nextIndex < 0 || nextIndex >= totalPages || nextIndex === safeIndex) return;
      if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
      setFlipDirection(direction);
      setPageIndex(nextIndex);
      flipTimerRef.current = window.setTimeout(() => {
        setFlipDirection(null);
      }, 460);
    },
    [safeIndex, totalPages],
  );

  const goPrev = useCallback(() => {
    triggerFlip(safeIndex - 1, "prev");
  }, [safeIndex, triggerFlip]);

  const goNext = useCallback(() => {
    triggerFlip(safeIndex + 1, "next");
  }, [safeIndex, triggerFlip]);

  if (!currentDish) return null;

  const dishImage = currentDish.image ?? FALLBACK_IMAGE;

  return (
    <div
      className="book-flip-shell"
      tabIndex={0}
      aria-label="Interactive menu book"
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          goNext();
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          goPrev();
        }
      }}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        if (touchStartX.current === null) return;
        const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
        const delta = endX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) < 42) return;
        if (delta < 0) goNext();
        else goPrev();
      }}
    >
      <div className="book-toolbar">
        <div className="book-toolbar-title">
          <BookOpen size={16} aria-hidden="true" />
          <span>Menu Book</span>
          <span className="book-page-badge">
            Dish {safeIndex + 1} of {totalPages}
          </span>
        </div>
        <button className="book-view-toggle" type="button" onClick={onSwitchToGrid}>
          <LayoutGrid size={14} aria-hidden="true" />
          Grid view
        </button>
      </div>

      <div className="book-stage">
        <div
          key={currentDish.id}
          className={`book-spread${isSinglePage ? " is-single" : ""}${
            flipDirection === "next"
              ? " is-flip-next"
              : flipDirection === "prev"
                ? " is-flip-prev"
                : ""
          }`}
        >
          {/* Left Page: Ingredients & Kitchen Craft */}
          <section className="book-page book-page-left book-ingredients-page" aria-label={`${currentDish.name} ingredients`}>
            <div className="book-page-meta">
              <span>{currentDish.category}</span>
              <span>Ingredients</span>
            </div>

            <div className="book-ingredients-content">
              <p className="book-ingredients-eyebrow">
                <Sparkles size={13} aria-hidden="true" />
                Kitchen Craft
              </p>
              <h2 className="book-dish-heading">{currentDish.name}</h2>
              {currentDish.description && (
                <p className="book-dish-summary">{currentDish.description}</p>
              )}

              <div className="book-ingredients-box">
                <h3>Key Ingredients</h3>
                <ul className="book-ingredients-list">
                  {currentDish.ingredients.map((item, idx) => (
                    <li
                      className="book-ingredient-item"
                      key={item}
                      style={{ "--ing-delay": `${idx * 45}ms` } as CSSProperties}
                    >
                      <Leaf size={13} aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="book-nutrition-box" aria-label="Nutrition per serving">
                <h3>Nutrition per serving</h3>
                <div className="book-nutrition-grid">
                  <div><span>Calories</span><strong>{currentDish.nutrition.calories} kcal</strong></div>
                  <div><span>Protein</span><strong>{currentDish.nutrition.protein}</strong></div>
                  <div><span>Carbs</span><strong>{currentDish.nutrition.carbs}</strong></div>
                  <div><span>Fat</span><strong>{currentDish.nutrition.fat}</strong></div>
                </div>
              </div>
            </div>

            <div className="book-page-footer-note">
              <span>Prepared fresh to order · Prices in NPR</span>
              <span>No. {String(safeIndex + 1).padStart(2, "0")}</span>
            </div>
          </section>

          {/* Right Page: Product Image & Order Details */}
          <section className="book-page book-page-right book-product-page" aria-label={`${currentDish.name} order details`}>
            <div className="book-page-meta">
              <span>Signature Plate</span>
              <span>Order</span>
            </div>

            <button
              className="dish-image-button book-image-button"
              type="button"
              onClick={() => onSelectDish(currentDish)}
              aria-label={`View ${currentDish.name}`}
            >
              <img
                className="dish-image-backdrop"
                src={dishImage}
                alt=""
                aria-hidden="true"
                decoding="async"
              />
              <img
                className="dish-image-main"
                src={dishImage}
                alt={currentDish.name}
                decoding="async"
              />
              {safeIndex === 0 && (
                <span className="dish-ribbon">Kitchen favourite</span>
              )}
            </button>

            <div className="book-page-body">
              <div className="book-order-summary">
                <div>
                  <span className="book-order-label">Price</span>
                  <div className="dish-price book-order-price">
                    Rs. {currentDish.price}
                    <small>{currentDish.portions.length > 1 ? " / single" : ""}</small>
                  </div>
                </div>
                <button
                  className="button button-primary hallmark-btn book-order-cta"
                  type="button"
                  onClick={() => onSelectDish(currentDish)}
                >
                  <Plus size={16} aria-hidden="true" />
                  Add to order
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>

      <div className="book-controls">
        <button
          className="book-nav-button"
          type="button"
          onClick={goPrev}
          disabled={safeIndex === 0}
        >
          <ChevronLeft size={16} aria-hidden="true" />
          Previous
        </button>

        <div className="book-dots" role="tablist" aria-label="Menu book dishes">
          {dishes.map((dishItem, index) => (
            <button
              key={dishItem.id}
              type="button"
              role="tab"
              aria-selected={index === safeIndex}
              aria-label={`Go to ${dishItem.name}`}
              className={`book-dot${index === safeIndex ? " is-active" : ""}`}
              onClick={() =>
                triggerFlip(index, index > safeIndex ? "next" : "prev")
              }
            />
          ))}
        </div>

        <button
          className="book-nav-button"
          type="button"
          onClick={goNext}
          disabled={safeIndex >= totalPages - 1}
        >
          Next
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
