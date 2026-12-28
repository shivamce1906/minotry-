import { connectDatabase, disconnectDatabase } from "../config/db.config";
import { CategoryModel } from "../models/category.model";
import { ProductModel } from "../models/product.model";

const categories = [
  {
    name: "Workspace Gear",
    slug: "workspace",
    description: "Keyboards, hubs and organizers for productive desks",
    iconKey: "laptop",
  },
  {
    name: "Smart Audio",
    slug: "audio",
    description: "Headphones and speakers for focused listening",
    iconKey: "headphones",
  },
  {
    name: "Drinkware",
    slug: "drinkware",
    description: "Insulated bottles and tumblers for daily use",
    iconKey: "cup",
  },
  {
    name: "Desk Lighting",
    slug: "lighting",
    description: "LED bars and ambient lamps for comfortable workspaces",
    iconKey: "lamp",
  },
  {
    name: "Storage & Bins",
    slug: "storage",
    description: "Modular trays and organizers for tidy desks",
    iconKey: "package",
  },
  {
    name: "Carry & Protection",
    slug: "protection",
    description: "Sleeves, cases and covers for everyday carry",
    iconKey: "shield",
  },
] as const;

const products = [
  {
    sku: "MNT-KB-401",
    name: "Tactile Wireless Mechanical Keyboard",
    category: "Workspace Gear",
    categorySlug: "workspace",
    price: 3499,
    originalPrice: 5499,
    rating: 4.9,
    reviewCount: 284,
    stock: 9,
    maxStock: 40,
    badge: "NEW ARRIVAL",
    tags: ["flash", "bestseller", "top-rated"],
    imageSrc: "/images/hero-workspace.jpg",
    imagePublicIds: [],
    gallery: ["/images/hero-workspace.jpg", "/images/hero-audio.jpg"],
    description:
      "Low-profile wireless mechanical keyboard with tactile switches and tri-mode connectivity.",
    highlights: [
      "Hot-swappable tactile switches",
      "Bluetooth, 2.4GHz and USB-C connectivity",
      "Up to 180 hours of battery life",
    ],
    specs: [
      { label: "Layout", value: "75% Compact" },
      { label: "Battery", value: "4000 mAh" },
      { label: "Warranty", value: "2 Years" },
    ],
    autoOfferLabel: "New Arrival Savings",
    autoOfferPercent: 15,
    isActive: true,
  },
  {
    sku: "MNT-AU-205",
    name: "Studio ANC Wireless Headphones",
    category: "Smart Audio",
    categorySlug: "audio",
    price: 4799,
    originalPrice: 6999,
    rating: 4.8,
    reviewCount: 196,
    stock: 6,
    maxStock: 30,
    badge: "NEW DROP",
    tags: ["flash", "new", "top-rated"],
    imageSrc: "/images/hero-audio.jpg",
    imagePublicIds: [],
    gallery: ["/images/hero-audio.jpg", "/images/hero-workspace.jpg"],
    description:
      "Wireless over-ear headphones with adaptive noise cancellation and long battery life.",
    highlights: [
      "Adaptive hybrid noise cancellation",
      "42-hour battery life",
      "Multipoint Bluetooth pairing",
    ],
    specs: [
      { label: "Connectivity", value: "Bluetooth 5.3" },
      { label: "Battery", value: "42 hours" },
      { label: "Warranty", value: "18 Months" },
    ],
    autoOfferLabel: "Season Launch Offer",
    autoOfferPercent: 10,
    isActive: true,
  },
  {
    sku: "MNT-DR-118",
    name: "Insulated Steel Bottle - 750ml",
    category: "Drinkware",
    categorySlug: "drinkware",
    price: 899,
    originalPrice: 1299,
    rating: 4.7,
    reviewCount: 412,
    stock: 14,
    maxStock: 60,
    badge: "31% OFF",
    tags: ["flash", "bestseller"],
    imageSrc: "/images/hero-workspace.jpg",
    imagePublicIds: [],
    gallery: ["/images/hero-workspace.jpg"],
    description:
      "Double-wall stainless steel bottle with a leakproof cap and sweat-free finish.",
    highlights: [
      "Keeps drinks cold for 24 hours",
      "BPA-free stainless steel interior",
      "Leakproof twist cap",
    ],
    specs: [
      { label: "Capacity", value: "750 ml" },
      { label: "Material", value: "304 Stainless Steel" },
      { label: "Warranty", value: "1 Year" },
    ],
    autoOfferLabel: "Warehouse Deal",
    autoOfferPercent: 10,
    isActive: true,
  },
  {
    sku: "MNT-LT-602",
    name: "Minimal LED Monitor Light Bar",
    category: "Desk Lighting",
    categorySlug: "lighting",
    price: 1899,
    originalPrice: 2499,
    rating: 4.9,
    reviewCount: 221,
    stock: 19,
    maxStock: 40,
    badge: "TOP RATED",
    tags: ["top-rated", "bestseller"],
    imageSrc: "/images/hero-audio.jpg",
    imagePublicIds: [],
    gallery: ["/images/hero-audio.jpg"],
    description:
      "Asymmetric monitor light bar that illuminates a desk without glare on the screen.",
    highlights: [
      "CRI 95+ LED array",
      "Adjustable brightness and color temperature",
      "USB-C powered",
    ],
    specs: [
      { label: "Length", value: "450 mm" },
      { label: "Color Temp", value: "2700K-6500K" },
      { label: "Warranty", value: "18 Months" },
    ],
    isActive: true,
  },
  {
    sku: "MNT-ST-512",
    name: "Modular Desk Organizer Tray Set",
    category: "Storage & Bins",
    categorySlug: "storage",
    price: 1199,
    originalPrice: 1699,
    rating: 4.6,
    reviewCount: 93,
    stock: 28,
    maxStock: 50,
    badge: "NEW",
    tags: ["new"],
    imageSrc: "/images/hero-workspace.jpg",
    imagePublicIds: [],
    gallery: ["/images/hero-workspace.jpg"],
    description:
      "Four-piece magnetic tray set for organizing cables, cards and daily desk tools.",
    highlights: [
      "Magnetic interlocking trays",
      "Soft micro-suede base",
      "Includes six divider labels",
    ],
    specs: [
      { label: "Pieces", value: "4 Modular Trays" },
      { label: "Footprint", value: "260 x 180 mm" },
      { label: "Warranty", value: "1 Year" },
    ],
    isActive: true,
  },
  {
    sku: "MNT-PR-704",
    name: 'Weatherproof Laptop Sleeve 16"',
    category: "Carry & Protection",
    categorySlug: "protection",
    price: 1399,
    originalPrice: 1999,
    rating: 4.7,
    reviewCount: 167,
    stock: 22,
    maxStock: 45,
    badge: "LIMITED",
    tags: ["new", "top-rated"],
    imageSrc: "/images/hero-audio.jpg",
    imagePublicIds: [],
    gallery: ["/images/hero-audio.jpg"],
    description:
      "Slim water-repellent laptop sleeve with shock absorption and a hidden charger pocket.",
    highlights: [
      "Fits laptops up to 16 inches",
      "Water-repellent exterior",
      "Plush fleece-lined interior",
    ],
    specs: [
      { label: "Fits Up To", value: '16" Laptop' },
      { label: "Exterior", value: "Recycled Twill" },
      { label: "Warranty", value: "2 Years" },
    ],
    isActive: true,
  },
] as const;

async function seedSampleProducts(): Promise<void> {
  await connectDatabase();

  try {
    for (const category of categories) {
      await CategoryModel.updateOne(
        { slug: category.slug },
        { $set: { ...category, isActive: true } },
        { upsert: true }
      );
    }

    for (const product of products) {
      await ProductModel.updateOne(
        { sku: product.sku },
        { $set: product },
        { upsert: true }
      );
    }

    console.log(
      `[seed] Added or updated ${categories.length} categories and ${products.length} sample products.`
    );
  } finally {
    await disconnectDatabase();
  }
}

void seedSampleProducts().catch((error: unknown) => {
  console.error("[seed] Failed to seed sample products:", error);
  process.exitCode = 1;
});
