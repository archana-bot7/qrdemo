import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from "react";

export const categories = ["All dishes", "Snacks & Tawa", "Fried Items", "Rice & Biryani", "Coffee"] as const;
export type MenuCategory = (typeof categories)[number];
export type Portion = "single" | "double";

export interface DishNutrition {
  calories: number;
  protein: string;
  carbs: string;
  fat: string;
}

export interface Dish {
  id: string;
  name: string;
  category: Exclude<MenuCategory, "All dishes">;
  price: number;
  doublePrice?: number;
  portions: Portion[];
  description: string;
  ingredients: string[];
  nutrition: DishNutrition;
  image?: string;
}

const tawaPhoto = "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80";
const friedPhoto = "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80";

function dish(
  id: string,
  name: string,
  category: Dish["category"],
  price: number,
  description: string,
  ingredients: string[],
  nutrition: DishNutrition,
  image = category === "Fried Items" || category === "Rice & Biryani" ? friedPhoto : tawaPhoto,
  doublePrice?: number,
): Dish {
  return {
    id,
    name,
    category,
    price,
    description,
    ingredients,
    nutrition,
    portions: doublePrice ? ["single", "double"] : ["single"],
    image,
    ...(doublePrice ? { doublePrice } : {}),
  };
}

export const dishes: Dish[] = [
  dish("chicken-tawa", "Chicken Tawa", "Snacks & Tawa", 400, "Sizzling skillet-seared chicken tossed in Nepali spices and fresh herbs.", ["Boneless chicken", "Ginger-garlic paste", "Cumin & coriander", "Red chilli", "Sautéed onions", "Fresh cilantro"], { calories: 380, protein: "32g", carbs: "9g", fat: "23g" }, "/menu-images/pasted-01.png"),
  dish("mutton-tawa", "Mutton Tawa", "Snacks & Tawa", 600, "Tender bone-in mutton slow-seared on a hot iron tawa with aromatic spices.", ["Tender mutton", "Mustard oil", "Timur (Sichuan pepper)", "Garlic & ginger", "Turmeric", "Green chillies"], { calories: 460, protein: "30g", carbs: "7g", fat: "34g" }, "/menu-images/pasted-02.png"),
  dish("fish-tawa", "Fish Tawa", "Snacks & Tawa", 450, "Pan-seared river fish fillets marinated in tangy Himalayan spices.", ["Fresh river fish", "Lemon juice", "Ajwain (carom seeds)", "Turmeric & chilli", "Garlic", "Coriander leaves"], { calories: 310, protein: "29g", carbs: "6g", fat: "18g" }, "/menu-images/dish-01.png"),
  dish("mutton-pakku", "Mutton Pakku", "Snacks & Tawa", 600, "Traditional Nepali slow-braised spiced mutton cooked in its own rich juices.", ["Bone-in mutton", "Whole garam masala", "Mustard oil", "Bay leaf & clove", "Ginger-garlic", "Black pepper"], { calories: 490, protein: "31g", carbs: "6g", fat: "37g" }, "/menu-images/pasted-04.png"),
  dish("buff-chilli", "Buff Chilli", "Snacks & Tawa", 500, "Crisp-seared buff strips wok-tossed with bell peppers and spicy chilli glaze.", ["Sliced buff", "Bell peppers", "Red & green chillies", "Soy & tomato glaze", "Spring onions", "Garlic"], { calories: 410, protein: "28g", carbs: "16g", fat: "25g" }, "/menu-images/pasted-01.png"),
  dish("bhutan-fry", "Bhutan Fry", "Fried Items", 300, "Classic Newari-style stir-fried spiced offal, crisp and aromatic.", ["Cleaned mutton tripe", "Roasted cumin", "Mustard oil", "Ginger & garlic", "Red chilli flakes", "Fresh coriander"], { calories: 340, protein: "26g", carbs: "5g", fat: "23g" }, "/menu-images/bhutan-fry.png"),
  dish("buff-fry", "Buff Fry", "Fried Items", 350, "Crunchy pan-fried buff bites seasoned with toasted cumin and herbs.", ["Marinated buff", "Toasted cumin", "Garlic", "Turmeric", "Crushed chilli", "Lime wedge"], { calories: 390, protein: "30g", carbs: "6g", fat: "27g" }, "/menu-images/pasted-04.png"),
  dish("chicken-fry", "Chicken Fry", "Fried Items", 380, "Golden-fried spiced chicken morsels with a crisp crust and juicy centre.", ["Chicken pieces", "Rice flour & spices", "Ginger-garlic", "Kashmiri chilli", "Curry leaves", "Lemon"], { calories: 430, protein: "29g", carbs: "18g", fat: "26g" }, "/menu-images/dish-02.png"),
  dish("pork-fry", "Pork Fry", "Fried Items", 400, "Richly spiced crispy pork belly bites tossed with onions and chillies.", ["Pork belly", "Black pepper", "Garlic & ginger", "Green chillies", "Sliced onions", "Coriander"], { calories: 520, protein: "24g", carbs: "8g", fat: "43g" }, "/menu-images/pasted-02.png"),
  dish("fish-fry", "Fish Fry", "Fried Items", 400, "Crispy golden-fried fish fillets coated in a light spiced batter.", ["Fresh fish fillets", "Turmeric & cumin", "Garlic paste", "Rice flour", "Lemon juice", "Chaat spice"], { calories: 360, protein: "27g", carbs: "15g", fat: "21g" }, "/menu-images/dish-01.png"),
  dish("veg-fried-rice", "Veg Fried Rice", "Rice & Biryani", 210, "Wok-tossed long-grain basmati rice with crisp seasonal garden vegetables.", ["Basmati rice", "Carrots & peas", "French beans", "Spring onions", "Light soy", "White pepper"], { calories: 390, protein: "9g", carbs: "62g", fat: "11g" }, "/menu-images/veg-fried-rice.avif"),
  dish("chicken-fried-rice", "Chicken Fried Rice", "Rice & Biryani", 280, "Fragrant wok-fried rice with tender diced chicken and scrambled egg.", ["Basmati rice", "Diced chicken", "Free-range egg", "Cabbage & carrots", "Garlic", "Spring onions"], { calories: 480, protein: "24g", carbs: "58g", fat: "16g" }, "/menu-images/dish-04.png"),
  dish("buff-fried-rice", "Buff Fried Rice", "Rice & Biryani", 300, "Hearty wok-fried rice tossed with spiced buff strips and crunchy veggies.", ["Basmati rice", "Spiced buff strips", "Mixed vegetables", "Garlic & ginger", "Soy sauce", "Spring onions"], { calories: 510, protein: "25g", carbs: "57g", fat: "19g" }, "/menu-images/buff-fried-rice.jpg"),
  dish("egg-fried-rice", "Egg Fried Rice", "Rice & Biryani", 240, "Fluffy steamed rice stir-fried with golden scrambled eggs and scallions.", ["Basmati rice", "Scrambled eggs", "Spring onions", "Garlic", "Sesame oil", "White pepper"], { calories: 430, protein: "15g", carbs: "59g", fat: "14g" }, "/menu-images/dish-05.png"),
  dish("veg-biryani", "Veg Biryani", "Rice & Biryani", 280, "Aromatic saffron basmati rice layered with spiced seasonal vegetables.", ["Aged basmati rice", "Saffron milk", "Seasonal vegetables", "Mint & cilantro", "Crispy onions", "Whole spices"], { calories: 450, protein: "11g", carbs: "68g", fat: "15g" }, "/menu-images/veg-biryani.jpeg"),
  dish("chicken-biryani", "Chicken Biryani", "Rice & Biryani", 500, "Slow-cooked dum biryani with marinated chicken, saffron, and fragrant herbs.", ["Aged basmati rice", "Marinated chicken", "Saffron & ghee", "Caramelised onions", "Mint & rosewater", "Cardamom & cloves"], { calories: 590, protein: "33g", carbs: "64g", fat: "22g" }, "/menu-images/chicken-biryani.jpeg"),
  dish("sekuwa", "Sekuwa", "Snacks & Tawa", 300, "Charcoal-grilled Nepali skewers marinated in traditional Himalayan spices.", ["Charcoal-grilled meat", "Mustard oil", "Timur & cumin", "Ginger-garlic", "Fenugreek", "Fresh lime"], { calories: 350, protein: "31g", carbs: "5g", fat: "22g" }, "/menu-images/sekuwa.webp"),
  dish("espresso", "Espresso", "Coffee", 100, "Concentrated single-origin shot with a rich hazelnut-coloured crema.", ["Himalayan Arabica beans", "Filtered spring water", "Rich natural crema"], { calories: 5, protein: "0g", carbs: "1g", fat: "0g" }, "/menu-images/espresso.jpeg"),
  dish("americano", "Americano", "Coffee", 140, "Smooth double espresso poured over hot or chilled filtered water.", ["Double espresso shot", "Filtered water", "Roasted Arabica notes"], { calories: 10, protein: "0g", carbs: "2g", fat: "0g" }, "/menu-images/americano.jpeg"),
  dish("cappuccino", "Cappuccino", "Coffee", 180, "Balanced espresso topped with steamed milk and velvety microfoam.", ["Double espresso", "Steamed whole milk", "Velvety microfoam", "Light cocoa dust"], { calories: 120, protein: "6g", carbs: "10g", fat: "6g" }, "/menu-images/cappuccino.jpeg"),
  dish("cafe-latte", "Cafe Latte", "Coffee", 180, "Silky steamed milk poured gently over smooth espresso.", ["Fresh espresso", "Steamed milk", "Delicate foam layer"], { calories: 150, protein: "8g", carbs: "13g", fat: "7g" }, "/menu-images/latte.jpeg"),
  dish("mocha", "Mocha", "Coffee", 220, "Rich dark chocolate melted into espresso with creamy milk and cocoa.", ["Double espresso", "Dark Belgian cocoa", "Steamed milk", "Whipped cream & nibs"], { calories: 240, protein: "7g", carbs: "29g", fat: "10g" }, "/menu-images/mocha.jpeg"),
  dish("matcha", "Matcha", "Coffee", 200, "Ceremonial-grade Japanese green tea whisked with creamy milk.", ["Ceremonial matcha", "Steamed or iced milk", "Light cane syrup", "Warm water"], { calories: 140, protein: "6g", carbs: "16g", fat: "5g" }, "/menu-images/matcha.jpeg"),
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
