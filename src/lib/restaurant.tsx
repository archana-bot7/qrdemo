import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from "react";

export const categories = ["All dishes", "Snacks & Tawa", "Fried Items", "Rice & Biryani", "Coffee"] as const;
export type MenuCategory = (typeof categories)[number];
export type Portion = "single" | "double";

export interface Dish {
  id: string;
  name: string;
  category: Exclude<MenuCategory, "All dishes">;
  price: number;
  doublePrice?: number;
  portions: Portion[];
  description: string;
  image?: string;
}

const foodPhoto = "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80";
const tawaPhoto = "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80";
const friedPhoto = "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80";

function dish(
  id: string,
  name: string,
  category: Dish["category"],
  price: number,
  description: string,
  image = category === "Fried Items" || category === "Rice & Biryani" ? friedPhoto : tawaPhoto,
  doublePrice?: number,
): Dish {
  return {
    id,
    name,
    category,
    price,
    description,
    portions: doublePrice ? ["single", "double"] : ["single"],
    image,
    ...(doublePrice ? { doublePrice } : {}),
  };
}

export const dishes: Dish[] = [
  dish("chicken-tawa", "Chicken Tawa", "Snacks & Tawa", 400, "", "/menu-images/pasted-01.png"),
  dish("mutton-tawa", "Mutton Tawa", "Snacks & Tawa", 600, "", "/menu-images/pasted-02.png"),
  dish("fish-tawa", "Fish Tawa", "Snacks & Tawa", 450, "", "/menu-images/dish-01.png"),
  dish("mutton-pakku", "Mutton Pakku", "Snacks & Tawa", 600, "", "/menu-images/pasted-04.png"),
  dish("buff-chilli", "Buff Chilli", "Snacks & Tawa", 500, "", "/menu-images/pasted-01.png"),
  dish("bhutan-fry", "Bhutan Fry", "Fried Items", 300, "", "/menu-images/bhutan-fry.png"),
  dish("buff-fry", "Buff Fry", "Fried Items", 350, "", "/menu-images/pasted-04.png"),
  dish("chicken-fry", "Chicken Fry", "Fried Items", 380, "", "/menu-images/dish-02.png"),
  dish("pork-fry", "Pork Fry", "Fried Items", 400, "", "/menu-images/pasted-02.png"),
  dish("fish-fry", "Fish Fry", "Fried Items", 400, "", "/menu-images/dish-01.png"),
  dish("veg-fried-rice", "Veg Fried Rice", "Rice & Biryani", 210, "", "/menu-images/veg-fried-rice.avif"),
  dish("chicken-fried-rice", "Chicken Fried Rice", "Rice & Biryani", 280, "", "/menu-images/dish-04.png"),
  dish("buff-fried-rice", "Buff Fried Rice", "Rice & Biryani", 300, "", "/menu-images/buff-fried-rice.jpg"),
  dish("egg-fried-rice", "Egg Fried Rice", "Rice & Biryani", 240, "", "/menu-images/dish-05.png"),
  dish("veg-biryani", "Veg Biryani", "Rice & Biryani", 280, "", "/menu-images/veg-biryani.jpeg"),
  dish("chicken-biryani", "Chicken Biryani", "Rice & Biryani", 500, "", "/menu-images/chicken-biryani.jpeg"),
  dish("sekuwa", "Sekuwa", "Snacks & Tawa", 300, "", "/menu-images/sekuwa.webp"),
  dish("espresso", "Espresso", "Coffee", 100, "", "/menu-images/espresso.jpeg"),
  dish("americano", "Americano", "Coffee", 140, "", "/menu-images/americano.jpeg"),
  dish("cappuccino", "Cappuccino", "Coffee", 180, "", "/menu-images/cappuccino.jpeg"),
  dish("cafe-latte", "Cafe Latte", "Coffee", 180, "", "/menu-images/latte.jpeg"),
  dish("mocha", "Mocha", "Coffee", 220, "", "/menu-images/mocha.jpeg"),
  dish("matcha", "Matcha", "Coffee", 200, "", "/menu-images/matcha.jpeg"),
];

export type OrderStatus = "New" | "Preparing" | "Served" | "Cancelled";
export interface OrderItem {
  dishId: string;
  name: string;
  quantity: number;
  portion: Portion;
  unitPrice: number;
}
export interface RestaurantOrder {
  id: string;
  customerName: string;
  table: number;
  items: OrderItem[];
  total: number;
  note: string;
  status: OrderStatus;
  isSample: boolean;
}
type NewOrder = Omit<RestaurantOrder, "id" | "status" | "isSample">;

const sampleOrders: RestaurantOrder[] = [
  {
    id: "sample-table-4",
    customerName: "Guest",
    table: 4,
    items: [{ dishId: "chicken-tawa", name: "Chicken Tawa", quantity: 2, portion: "single", unitPrice: 400 }],
    total: 800,
    note: "Mild spice, please.",
    status: "New",
    isSample: true,
  },
  {
    id: "sample-table-7",
    customerName: "Guest",
    table: 7,
    items: [
      { dishId: "veg-fried-rice", name: "Veg Fried Rice", quantity: 1, portion: "single", unitPrice: 210 },
      { dishId: "espresso", name: "Espresso", quantity: 2, portion: "single", unitPrice: 100 },
    ],
    total: 410,
    note: "",
    status: "Preparing",
    isSample: true,
  },
];

interface RestaurantContextValue {
  orders: RestaurantOrder[];
  customerOrders: RestaurantOrder[];
  addOrder: (order: NewOrder) => RestaurantOrder;
  updateStatus: (id: string, status: OrderStatus) => void;
}

const RestaurantContext = createContext<RestaurantContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [customerOrders, setCustomerOrders] = useState<RestaurantOrder[]>([]);
  const [orders, setOrders] = useState<RestaurantOrder[]>(sampleOrders);
  const nextOrderNumber = useRef(1);

  const value = useMemo<RestaurantContextValue>(() => ({
    orders,
    customerOrders,
    addOrder(order) {
      const created: RestaurantOrder = {
        ...order,
        id: `PR-${String(nextOrderNumber.current++).padStart(4, "0")}`,
        status: "New",
        isSample: false,
      };
      setCustomerOrders((current) => [...current, created]);
      setOrders((current) => [...current, created]);
      return created;
    },
    updateStatus(id, status) {
      setOrders((current) => {
        return current.map((order) => order.id === id ? { ...order, status } : order);
      });
      setCustomerOrders((current) => current.map((order) => order.id === id ? { ...order, status } : order));
    },
  }), [orders, customerOrders]);

  return <RestaurantContext.Provider value={value}>{children}</RestaurantContext.Provider>;
}

export function useRestaurant() {
  const context = useContext(RestaurantContext);
  if (!context) throw new Error("useRestaurant must be used within AppProvider");
  return context;
}
