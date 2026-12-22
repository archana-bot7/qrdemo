import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ClipboardList } from "lucide-react";
import { useRestaurant } from "../lib/restaurant";

export const Route = createFileRoute("/orders")({
  component: OrdersPage,
});

function OrdersPage() {
  const { customerOrders } = useRestaurant();

  return (
    <main className="content-width page-content orders-page">
      <p className="eyebrow">Your table, your order</p>
      <div className="page-title-row">
        <div>
          <h1>My orders</h1>
          <p className="page-intro">Orders placed during this preview session.</p>
        </div>
        <div className="title-actions">
          <Link className="button button-outline" to="/menu">Customer menu</Link>
          <Link className="button button-outline" to="/dashboard">Dashboard</Link>
        </div>
      </div>
      {customerOrders.length === 0 ? (
        <section className="empty-orders">
          <span className="empty-icon"><ClipboardList size={28} aria-hidden="true" /></span>
          <h2>No orders just yet</h2>
          <p>Your orders from this session will show up here.</p>
          <Link className="button button-primary" to="/menu">Explore the menu <ArrowRight size={16} /></Link>
        </section>
      ) : (
        <div className="customer-order-list">
          {[...customerOrders].reverse().map((order) => (
            <article className="customer-order-card" key={order.id}>
              <div className="customer-order-top">
                <div><span className="order-label">Order reference</span><strong>#{order.id}</strong></div>
                <span className={`status-pill status-${order.status.toLowerCase()}`}>{order.status}</span>
              </div>
              <div className="customer-order-details">
                <p><span>Table</span><strong>{order.table}</strong></p>
                {order.items.map((item, index) => (
                  <p key={`${order.id}-${index}`}><span>{item.quantity} × {item.name} ({item.portion})</span><strong>Rs. {item.quantity * item.unitPrice}</strong></p>
                ))}
                {order.note && <p><span>Kitchen note</span><em>“{order.note}”</em></p>}
              </div>
              <div className="customer-order-total"><span>Total</span><strong>Rs. {order.total}</strong></div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
