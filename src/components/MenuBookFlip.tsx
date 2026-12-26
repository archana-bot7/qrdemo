import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight, LayoutGrid, Plus } from "lucide-react";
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
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [flipDirection, setFlipDirection] = useState<"next" | "prev" | null>(null);
  const touchStartX = useRef<number | null>(null);
  const flipTimerRef = useRef<number | null>(null);

  const perSpread = isSinglePage ? 1 : 2;
  const totalSpreads = Math.max(1, Math.ceil(dishes.length / perSpread));
  const safeSpreadIndex = Math.min(spreadIndex, totalSpreads - 1);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 860px)");
    const sync = () => setIsSinglePage(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    setSpreadIndex((prev) => Math.min(prev, Math.max(0, Math.ceil(dishes.length / perSpread) - 1)));
  }, [dishes.length, perSpread]);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
    };
  }, []);

  const triggerFlip = useCallback(
    (nextIndex: number, direction: "next" | "prev") => {
      if (nextIndex < 0 || nextIndex >= totalSpreads || nextIndex === safeSpreadIndex) return;
      if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
      setFlipDirection(direction);
      setSpreadIndex(nextIndex);
      flipTimerRef.current = window.setTimeout(() => {
        setFlipDirection(null);
      }, 420);
    },
    [safeSpreadIndex, totalSpreads],
  );

  const goPrev = useCallback(() => {
    triggerFlip(safeSpreadIndex - 1, "prev");
  }, [safeSpreadIndex, triggerFlip]);

  const goNext = useCallback(() => {
    triggerFlip(safeSpreadIndex + 1, "next");
  }, [safeSpreadIndex, triggerFlip]);

  const start = safeSpreadIndex * perSpread;
  const currentDishes = dishes.slice(start, start + perSpread);
  const pageLabel = isSinglePage
    ? `Page ${start + 1} of ${dishes.length}`
    : `Pages ${start + 1}${currentDishes.length > 1 ? `–${start + currentDishes.length}` : ""} of ${dishes.length}`;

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
          <span className="book-page-badge">{pageLabel}</span>
        </div>
        <button className="book-view-toggle" type="button" onClick={onSwitchToGrid}>
          <LayoutGrid size={14} aria-hidden="true" />
          Grid view
        </button>
      </div>

      <div className="book-stage">
        <div
          key={`${safeSpreadIndex}-${perSpread}`}
          className={`book-spread${isSinglePage ? " is-single" : ""}${
            flipDirection === "next"
              ? " is-flip-next"
              : flipDirection === "prev"
                ? " is-flip-prev"
                : ""
          }`}
        >
          {currentDishes.map((dish, offset) => {
            const dishImage = dish.image ?? FALLBACK_IMAGE;
            const pageNumber = start + offset + 1;

            return (
              <article
                className={`book-page ${offset === 0 ? "book-page-left" : "book-page-right"}`}
                key={dish.id}
              >
                <div className="book-page-meta">
                  <span>{dish.category}</span>
                  <span>No. {String(pageNumber).padStart(2, "0")}</span>
                </div>

                <button
                  className="dish-image-button book-image-button"
                  type="button"
                  onClick={() => onSelectDish(dish)}
                  aria-label={`View ${dish.name}`}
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
                    alt=""
                    decoding="async"
                  />
                  {pageNumber === 1 && (
                    <span className="dish-ribbon">Kitchen favourite</span>
                  )}
                </button>

                <div className="book-page-body">
                  <button
                    className="dish-name"
                    type="button"
                    onClick={() => onSelectDish(dish)}
                  >
                    {dish.name}
                  </button>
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
          {!isSinglePage && currentDishes.length === 1 && (
            <div className="book-page book-page-right book-page-colophon" aria-hidden="true">
              <p className="eyebrow">uchi Kitchen</p>
              <h3>Crafted fresh for your table.</h3>
              <p>Tap any dish to choose your portion and send your order straight to our kitchen.</p>
            </div>
          )}
        </div>
      </div>

      <div className="book-controls">
        <button
          className="book-nav-button"
          type="button"
          onClick={goPrev}
          disabled={safeSpreadIndex === 0}
        >
          <ChevronLeft size={16} aria-hidden="true" />
          Previous
        </button>

        <div className="book-dots" role="tablist" aria-label="Book pages">
          {Array.from({ length: totalSpreads }).map((_, index) => (
            <button
              key={index}
              type="button"
              role="tab"
              aria-selected={index === safeSpreadIndex}
              aria-label={`Go to spread ${index + 1}`}
              className={`book-dot${index === safeSpreadIndex ? " is-active" : ""}`}
              onClick={() =>
                triggerFlip(index, index > safeSpreadIndex ? "next" : "prev")
              }
            />
          ))}
        </div>

        <button
          className="book-nav-button"
          type="button"
          onClick={goNext}
          disabled={safeSpreadIndex >= totalSpreads - 1}
        >
          Next
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

