import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { ArrowRight } from "lucide-react";
import { useRestaurant, type OrderStatus, type RestaurantOrder } from "../lib/restaurant";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
});

const statuses: OrderStatus[] = ["New", "Preparing", "Served", "Cancelled"];

function DashboardPage() {
  const { orders, updateStatus } = useRestaurant();
  const sortedOrders = useMemo(
    () => [...orders].sort((a, b) => statusOrder(a.status) - statusOrder(b.status)),
    [orders],
  );
  const inKitchen = orders.filter((order) => order.status === "New" || order.status === "Preparing").length;
  const orderValue = orders.filter((order) => order.status !== "Cancelled").reduce((sum, order) => sum + order.total, 0);

  return (
    <main className="content-width page-content dashboard-page">
      <p className="eyebrow">Restaurant management</p>
      <div className="page-title-row dashboard-title-row">
        <div>
          <h1>Admin dashboard</h1>
          <p className="page-intro">Customer orders, table numbers and kitchen updates.</p>
        </div>
        <div className="title-actions">
          <Link className="button button-outline" to="/menu">Customer menu</Link>
          <Link className="button button-outline" to="/orders">My orders</Link>
        </div>
      </div>
      <section className="stats-grid" aria-label="Order statistics">
        <div className="stat-card"><span>Total orders</span><strong>{orders.length}</strong></div>
        <div className="stat-card"><span>In the kitchen</span><strong>{inKitchen}</strong></div>
        <div className="stat-card"><span>Order value · NPR</span><strong>{orderValue.toLocaleString("en-NP")}</strong></div>
      </section>

      <div className="orders-table-wrap">
        <table className="orders-table">
          <thead>
            <tr><th>Order</th><th>Customer</th><th>Table</th><th>Dishes</th><th>Total</th><th>Status</th></tr>
          </thead>
          <tbody>
            {sortedOrders.map((order) => (
              <OrderRow
                order={order}
                key={order.id}
                onStatusChange={(status) => updateStatus(order.id, status)}
              />
            ))}
          </tbody>
        </table>
      </div>
      <div className="dashboard-mobile-links">
        <Link to="/menu">Open customer menu <ArrowRight size={15} /></Link>
        <Link to="/orders">View my orders <ArrowRight size={15} /></Link>
      </div>
    </main>
  );
}

function OrderRow({ order, onStatusChange }: { order: RestaurantOrder; onStatusChange: (status: OrderStatus) => void }) {
  return (
    <tr>
      <td>      <strong>#{order.isSample ? "SAMPLE" : order.id}</strong>{order.isSample && <small>Sample order</small>}</td>
      <td>{order.customerName} · Table {order.table}</td>
      <td>{order.table}</td>
      <td>
        <div className="table-dishes">
          {order.items.map((item, index) => (
            <span key={`${item.dishId}-${index}`}>
              {item.quantity} × {item.name} <small>Rs. {item.unitPrice * item.quantity}</small>
              {item.portion === "double" && <small> · Double</small>}
            </span>
          ))}
          {order.note && <small className="table-note">Note: {order.note}</small>}
        </div>
      </td>
      <td><strong>Rs. {order.total.toLocaleString("en-NP")}</strong></td>
      <td>
        <label className="sr-only" htmlFor={`status-${order.id}-${order.table}`}>Status for table {order.table}</label>
        <select
          id={`status-${order.id}-${order.table}`}
          value={order.status}
          onChange={(event) => onStatusChange(event.target.value as OrderStatus)}
        >
          {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </td>
    </tr>
  );
}

function statusOrder(status: OrderStatus) {
  return statuses.indexOf(status);
}
