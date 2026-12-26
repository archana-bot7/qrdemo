import { useEffect, useRef, useState, type FormEvent } from "react";
import { ChefHat, Coffee, Flame, Minus, Plus, Search, ShoppingBag, Utensils, UtensilsCrossed } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  categories,
  dishes,
  useRestaurant,
  type Dish,
  type Portion,
} from "../lib/restaurant";

export const Route = createFileRoute("/menu")({
  component: MenuPage,
});

function MenuPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All dishes");
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const filtered = dishes.filter((dish) => {
    const matchesText = dish.name.toLowerCase().includes(query.trim().toLowerCase());
    const matchesCategory = category === "All dishes" || dish.category === category;
    return matchesText && matchesCategory;
  });
  const visibleDishes = filtered;

  return (
    <main className="content-width page-content menu-page">
      <div className="menu-layout">
        <aside className="menu-intro-card">
          <p className="eyebrow">From our kitchen</p>
          <p className="menu-panel-label">MENU</p>
          <h1>Something for every craving.</h1>
          <p className="page-intro">Old favourites. Fresh flavours. Find your next favourite dish.</p>
          <div className="menu-category-list" role="group" aria-label="Filter menu by category">
            {categories.map((item, index) => (
              <button
                className={`category-button${category === item ? " is-active" : ""}`}
                key={item}
                onClick={() => setCategory(item)}
                type="button"
              >
                {index === 0 && <Utensils size={15} aria-hidden="true" />}
                {index === 1 && <Flame size={15} aria-hidden="true" />}
                {index === 2 && <UtensilsCrossed size={15} aria-hidden="true" />}
                {index === 3 && <ChefHat size={15} aria-hidden="true" />}
                {index === 4 && <Coffee size={15} aria-hidden="true" />}
                {item}
              </button>
            ))}
          </div>
          <label className="search-field">
            <Search size={17} aria-hidden="true" />
            <span className="sr-only">Search dishes</span>
            <input
              type="search"
              placeholder="Search for a dish..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <div className="menu-intro-footer">
            <span>Prices in NPR</span>
            <Link to="/orders">View my orders</Link>
          </div>
        </aside>

        <section className="menu-products" aria-label="Menu dishes">
          <div className="menu-meta">
            <span>
              {query || category !== "All dishes"
                ? `${filtered.length} ${filtered.length === 1 ? "dish" : "dishes"} found`
                : "Our full menu"}
              {!query && category === "All dishes" && <span> · {dishes.length} dishes</span>}
            </span>
            {(query || category !== "All dishes") && (
              <button
                className="menu-clear-link"
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("All dishes");
                }}
              >
                Show all
              </button>
            )}
          </div>

          {visibleDishes.length ? (
            <div className="dish-grid">
              {visibleDishes.map((dish, index) => {
                const dishImage =
                  dish.image ??
                  "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80";

                return (
                  <article className="dish-card" key={dish.id}>
                    <button
                      className="dish-image-button"
                      type="button"
                      onClick={() => setSelectedDish(dish)}
                      aria-label={`View ${dish.name}`}
                    >
                      <img
                        className="dish-image-backdrop"
                        src={dishImage}
                        alt=""
                        aria-hidden="true"
                        loading={index > 5 ? "lazy" : "eager"}
                        decoding="async"
                      />
                      <img
                        className="dish-image-main"
                        src={dishImage}
                        alt=""
                        loading={index > 5 ? "lazy" : "eager"}
                        decoding="async"
                      />
                      {index === 0 && !query && category === "All dishes" && (
                        <span className="dish-ribbon">Kitchen favourite</span>
                      )}
                    </button>
                  <div className="dish-card-body">
                    <div className="dish-card-header">
                      <span className="dish-category-tag">{dish.category}</span>
                      <button className="dish-name" type="button" onClick={() => setSelectedDish(dish)}>
                        {dish.name}
                      </button>
                    </div>
                    <div className="dish-card-bottom">
                      <span className="dish-price">Rs. {dish.price}<small>{dish.portions.length > 1 ? " / single" : ""}</small></span>
                      <button
                        className="icon-button add-button"
                        type="button"
                        onClick={() => setSelectedDish(dish)}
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
          ) : (
            <div className="empty-search">
              <Search size={25} aria-hidden="true" />
              <h2>No dishes found</h2>
              <p>Try a different search or choose another category.</p>
              <button className="button button-outline" onClick={() => { setQuery(""); setCategory("All dishes"); }} type="button">
                Clear filters
              </button>
            </div>
          )}
        </section>

        {selectedDish && (
          <OrderDialog dish={selectedDish} onClose={() => setSelectedDish(null)} />
        )}
      </div>
    </main>
  );
}

function OrderDialog({ dish, onClose }: { dish: Dish; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [portion, setPortion] = useState<Portion>(dish.portions[0] ?? "single");
  const [quantity, setQuantity] = useState(1);
  const [name, setName] = useState("");
  const [table, setTable] = useState("");
  const [note, setNote] = useState("");
  const [orderId, setOrderId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const { addOrder } = useRestaurant();
  const portionPrice = portion === "double" ? dish.doublePrice ?? dish.price : dish.price;
  const total = portionPrice * quantity;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const tableNumber = Number(table);
    if (!Number.isInteger(tableNumber) || tableNumber < 1 || tableNumber > 999) {
      setError("Enter a whole table number between 1 and 999.");
      return;
    }
    const created = addOrder({
      customerName: name.trim() || "Guest",
      table: tableNumber,
      items: [{ dishId: dish.id, name: dish.name, quantity, portion, unitPrice: portionPrice }],
      total,
      note: note.trim(),
    });
    setError("");
    setOrderId(created.id);
  }

  return (
    <dialog
      className="order-dialog"
      ref={dialogRef}
      onCancel={onClose}
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          onClose();
        }
      }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      {orderId ? (
        <div className="order-success">
          <span className="success-mark" aria-hidden="true">✓</span>
          <p className="eyebrow">Order received</p>
          <h2>Your order is in!</h2>
          <p className="success-reference">Reference {orderId}</p>
          <div className="success-summary">
            <div><span>{quantity} × {dish.name}{portion === "double" ? " (double)" : ""}</span><strong>Rs. {total}</strong></div>
            <div><span>Table</span><strong>{table}</strong></div>
            {note && <p>“{note}”</p>}
          </div>
          <Link className="button button-primary button-full" to="/orders" onClick={onClose}>
            View my orders
          </Link>
          <button className="text-button" type="button" onClick={onClose}>Back to menu</button>
        </div>
      ) : (
        <form className="order-form" onSubmit={submitOrder}>
          <button className="dialog-close" type="button" onClick={onClose} aria-label="Close order dialog">×</button>
          <h2>{dish.name}</h2>
          <div className="dialog-image-frame">
            <img
              className="dialog-image-backdrop"
              src={dish.image ?? "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1000&q=85"}
              alt=""
              aria-hidden="true"
              decoding="async"
            />
            <img
              className="dialog-image"
              src={dish.image ?? "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1000&q=85"}
              alt={dish.name}
              decoding="async"
            />
          </div>
          {dish.ingredients.length > 0 && (
            <div className="dialog-ingredients" aria-label="Dish ingredients">
              {dish.ingredients.map((item) => (
                <span className="dialog-ingredient-pill" key={item}>{item}</span>
              ))}
            </div>
          )}
          <div className="dialog-nutrition-strip" aria-label="Nutrition per serving">
            <span><strong>{dish.nutrition.calories}</strong> kcal</span>
            <span><strong>{dish.nutrition.protein}</strong> protein</span>
            <span><strong>{dish.nutrition.carbs}</strong> carbs</span>
            <span><strong>{dish.nutrition.fat}</strong> fat</span>
          </div>
          <p className="dialog-price">Rs. {portionPrice}</p>
          {dish.portions.length > 1 && (
            <div className="portion-options" role="group" aria-label="Choose portion size">
              {dish.portions.map((option) => (
                <button
                  className={`portion-button${portion === option ? " is-active" : ""}`}
                  key={option}
                  type="button"
                  onClick={() => setPortion(option)}
                >
                  {option === "single" ? "Single portion" : "Double portion"}
                </button>
              ))}
            </div>
          )}
          <div className="quantity-row">
            <span>Quantity</span>
            <div className="quantity-control">
              <button className="icon-button" type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}><Minus size={17} /></button>
              <output aria-live="polite">{quantity}</output>
              <button className="icon-button" type="button" aria-label="Increase quantity" disabled={quantity >= 20} onClick={() => setQuantity((value) => Math.min(20, value + 1))}><Plus size={17} /></button>
            </div>
          </div>
          <label className="form-field">
            Your name (optional)
            <input maxLength={80} placeholder="Guest" value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label className="form-field">
            Table number
            <input
              required
              type="number"
              min="1"
              max="999"
              step="1"
              placeholder="Your table number"
              value={table}
              onChange={(event) => setTable(event.target.value)}
              aria-describedby={error ? "order-error" : undefined}
            />
          </label>
          <label className="form-field">
            A note for the kitchen (optional)
            <textarea maxLength={500} placeholder="Any special requests?" value={note} onChange={(event) => setNote(event.target.value)} />
            <span className="character-count">{note.length}/500</span>
          </label>
          {error && <p className="form-error" id="order-error" role="alert">{error}</p>}
          <button className="button button-primary button-full place-order" type="submit">
            <ShoppingBag size={17} aria-hidden="true" />
            Place order · Rs. {total}
          </button>
        </form>
      )}
    </dialog>
  );
}
