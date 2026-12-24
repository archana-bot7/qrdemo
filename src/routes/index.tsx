import { ArrowRight, Heart, Leaf, Utensils } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  return (
    <main>
      <section className="hero">
        <div className="hero-inner content-width">
          <p className="eyebrow eyebrow-light">Rooted in tradition. Served with love.</p>
          <h1>uchi</h1>
          <p className="hero-tagline">A taste of home.</p>
          <p className="hero-copy">
            From the heart of the Himalayas to your table.
            <br />
            Honest Nepali flavours, made to bring us together.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/menu">
              <Utensils size={16} aria-hidden="true" />
              Login as customer
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link className="button button-green" to="/dashboard">
              <Leaf size={16} aria-hidden="true" />
              Login as admin
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="hospitality-strip" aria-label="Our hospitality">
        <div className="content-width hospitality-items">
          <span><Utensils aria-hidden="true" /> Authentic Nepali kitchen</span>
          <span><Leaf aria-hidden="true" /> Freshly prepared, always</span>
          <span><Heart aria-hidden="true" /> A little taste of home</span>
        </div>
      </section>

      <section className="welcome-section content-width">
        <img
          className="welcome-image"
          src="/featured-nepali-dish.png"
          alt="A traditional Nepali thali meal served with rice, curry and fresh sides"
        />
        <div className="welcome-copy">
          <p className="eyebrow">Welcome to our table</p>
          <h2>A little Nepal.<br />A lot of heart.</h2>
          <p>
            The warmth of a shared table. The aroma of familiar spices. Every
            plate carries a little of the place we call home.
          </p>
          <Link className="button button-primary welcome-action" to="/menu">
            Explore menu <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}
