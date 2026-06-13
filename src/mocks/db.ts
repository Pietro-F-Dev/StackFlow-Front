import type { Product } from "@/schemas/product";
import type { Sale } from "@/schemas/sale";
import type { StockMovement } from "@/schemas/stock";
import type { User } from "@/schemas/auth";

export const users: (User & { password: string })[] = [
  {
    id: "u_admin",
    name: "Admin Demo",
    email: "admin@stockflow.dev",
    role: "admin",
    password: "admin123!",
  },
  {
    id: "u_seller",
    name: "Vendedor Demo",
    email: "seller@stockflow.dev",
    role: "seller",
    password: "seller123!",
  },
];

const now = new Date().toISOString();

export const products: Product[] = [
  {
    id: "p1",
    name: "Camiseta Básica Preta",
    sku: "CAM-BAS-PRETA",
    category: "Vestuário",
    costPrice: 1500,
    salePrice: 2990,
    quantity: 24,
    minStock: 5,
    taxCents: 0,
    shippingCents: 0,
    active: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "p2",
    name: "Caneca Cerâmica 300ml",
    sku: "CAN-CER-300",
    category: "Acessórios",
    costPrice: 800,
    salePrice: 1990,
    quantity: 3,
    minStock: 5,
    taxCents: 0,
    shippingCents: 0,
    active: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "p3",
    name: "Mochila Casual 20L",
    sku: "MOC-CAS-20L",
    category: "Acessórios",
    costPrice: 6500,
    salePrice: 12990,
    quantity: 12,
    minStock: 3,
    taxCents: 0,
    shippingCents: 0,
    active: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "p4",
    name: "Boné Aba Reta",
    sku: "BON-ABA-RETA",
    category: "Vestuário",
    costPrice: 1800,
    salePrice: 3990,
    quantity: 8,
    minStock: 4,
    taxCents: 0,
    shippingCents: 0,
    active: true,
    createdAt: now,
    updatedAt: now,
  },
];

const dayOf = (daysAgo: number) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString();
};

export const sales: Sale[] = [
  {
    id: "s1",
    date: dayOf(1),
    items: [
      { productId: "p1", name: "Camiseta Básica Preta", qty: 2, unitPrice: 2990, unitCost: 1500 },
    ],
    grossTotal: 5980,
    netTotal: 2980,
    discountCents: 0,
    taxCents: 0,
    shippingCents: 1500,
    totalPaid: 7480,
    userId: "u_seller",
  },
  {
    id: "s2",
    date: dayOf(3),
    items: [
      { productId: "p3", name: "Mochila Casual 20L", qty: 1, unitPrice: 12990, unitCost: 6500 },
      { productId: "p4", name: "Boné Aba Reta", qty: 1, unitPrice: 3990, unitCost: 1800 },
    ],
    grossTotal: 16980,
    netTotal: 8680,
    discountCents: 1000,
    taxCents: 0,
    shippingCents: 2500,
    totalPaid: 18480,
    notes: "Entrega expressa",
    userId: "u_admin",
  },
];

export const stockMovements: StockMovement[] = [
  {
    id: "m1",
    productId: "p1",
    productName: "Camiseta Básica Preta",
    type: "in",
    qty: 30,
    reason: "Reposição inicial",
    userId: "u_admin",
    date: dayOf(10),
  },
  {
    id: "m2",
    productId: "p1",
    productName: "Camiseta Básica Preta",
    type: "sale",
    qty: -2,
    refSaleId: "s1",
    userId: "u_seller",
    date: dayOf(1),
  },
];

let idCounter = 100;
export const nextId = (prefix: string) => `${prefix}${++idCounter}`;
