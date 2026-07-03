import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

/** Deterministic placeholder image for a given seed keyword. */
const img = (seed: string) => `https://picsum.photos/seed/${seed}/800/800`;

// Idempotent: clear existing data in FK-safe order before reseeding.
async function reset() {
  await prisma.review.deleteMany();
  await prisma.couponRedemption.deleteMany();
  await prisma.returnRequest.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.shipment.deleteMany();
  await prisma.order.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.category.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.address.deleteMany();
  await prisma.passwordResetToken.deleteMany();
  await prisma.account.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
}

async function seed() {
  // ---- Users -------------------------------------------------------------
  const adminPassword = await bcrypt.hash("Admin@123", 10);
  const customerPassword = await bcrypt.hash("Customer@123", 10);

  const admin = await prisma.user.create({
    data: {
      name: "Store Admin",
      email: "admin@nextshop.dev",
      passwordHash: adminPassword,
      role: "ADMIN",
      emailVerified: new Date(),
    },
  });

  const customer = await prisma.user.create({
    data: {
      name: "Aarav Sharma",
      email: "customer@nextshop.dev",
      passwordHash: customerPassword,
      role: "CUSTOMER",
      emailVerified: new Date(),
      addresses: {
        create: {
          type: "SHIPPING",
          fullName: "Aarav Sharma",
          phone: "9876543210",
          line1: "12 MG Road",
          city: "Bengaluru",
          state: "Karnataka",
          postalCode: "560001",
          country: "India",
          isDefault: true,
        },
      },
      cart: { create: {} },
      wishlist: { create: {} },
    },
  });

  // ---- Categories --------------------------------------------------------
  const categoryData = [
    { name: "Electronics", slug: "electronics", image: img("electronics") },
    { name: "Fashion", slug: "fashion", image: img("fashion") },
    { name: "Home & Living", slug: "home-living", image: img("home") },
    { name: "Footwear", slug: "footwear", image: img("footwear") },
    { name: "Accessories", slug: "accessories", image: img("accessories") },
  ];
  const categories = Object.fromEntries(
    await Promise.all(
      categoryData.map(async (c, i) => [
        c.slug,
        await prisma.category.create({ data: { ...c, position: i } }),
      ]),
    ),
  ) as Record<string, { id: string }>;

  // ---- Brands ------------------------------------------------------------
  const brandData = [
    { name: "Nova", slug: "nova" },
    { name: "Aether", slug: "aether" },
    { name: "Zephyr", slug: "zephyr" },
    { name: "Lumen", slug: "lumen" },
  ];
  const brands = Object.fromEntries(
    await Promise.all(
      brandData.map(async (b) => [
        b.slug,
        await prisma.brand.create({ data: { ...b, logo: img(`logo-${b.slug}`) } }),
      ]),
    ),
  ) as Record<string, { id: string }>;

  // ---- Products ----------------------------------------------------------
  type ProductSeed = {
    name: string;
    slug: string;
    description: string;
    price: number;
    compareAtPrice?: number;
    category: string;
    brand: string;
    stock: number;
    featured?: boolean;
    trending?: boolean;
    rating: number;
    ratingCount: number;
    tags: string[];
    specs: { key: string; value: string }[];
    variants?: { name: string; options: Record<string, string>; stock: number; price?: number }[];
  };

  const products: ProductSeed[] = [
    {
      name: "Nova Wireless Noise-Cancelling Headphones",
      slug: "nova-wireless-headphones",
      description:
        "Immersive over-ear headphones with adaptive active noise cancellation, 40-hour battery life, and plush memory-foam ear cushions for all-day comfort.",
      price: 8999,
      compareAtPrice: 12999,
      category: "electronics",
      brand: "nova",
      stock: 120,
      featured: true,
      trending: true,
      rating: 4.6,
      ratingCount: 214,
      tags: ["audio", "wireless", "noise-cancelling"],
      specs: [
        { key: "Battery", value: "40 hours" },
        { key: "Connectivity", value: "Bluetooth 5.3" },
        { key: "Weight", value: "250 g" },
      ],
      variants: [
        { name: "Midnight Black", options: { color: "Black" }, stock: 60 },
        { name: "Arctic White", options: { color: "White" }, stock: 60 },
      ],
    },
    {
      name: "Aether Smartwatch Series 6",
      slug: "aether-smartwatch-series-6",
      description:
        "A sleek fitness companion with AMOLED always-on display, SpO2 and ECG sensors, GPS, and 7-day battery life. Water resistant to 50m.",
      price: 15999,
      compareAtPrice: 19999,
      category: "electronics",
      brand: "aether",
      stock: 80,
      featured: true,
      trending: true,
      rating: 4.4,
      ratingCount: 158,
      tags: ["wearable", "fitness", "smartwatch"],
      specs: [
        { key: "Display", value: '1.9" AMOLED' },
        { key: "Battery", value: "7 days" },
        { key: "Water Resistance", value: "5 ATM" },
      ],
      variants: [
        { name: "41mm", options: { size: "41mm" }, stock: 40 },
        { name: "45mm", options: { size: "45mm" }, stock: 40, price: 17999 },
      ],
    },
    {
      name: "Zephyr Running Shoes",
      slug: "zephyr-running-shoes",
      description:
        "Featherlight performance runners with responsive foam midsole and breathable engineered mesh upper. Built for tempo runs and daily miles.",
      price: 5499,
      compareAtPrice: 6999,
      category: "footwear",
      brand: "zephyr",
      stock: 200,
      trending: true,
      rating: 4.7,
      ratingCount: 342,
      tags: ["running", "sports", "shoes"],
      specs: [
        { key: "Upper", value: "Engineered mesh" },
        { key: "Drop", value: "8 mm" },
        { key: "Weight", value: "210 g" },
      ],
      variants: [
        { name: "UK 7", options: { size: "UK 7" }, stock: 50 },
        { name: "UK 8", options: { size: "UK 8" }, stock: 60 },
        { name: "UK 9", options: { size: "UK 9" }, stock: 50 },
        { name: "UK 10", options: { size: "UK 10" }, stock: 40 },
      ],
    },
    {
      name: "Lumen Smart LED Desk Lamp",
      slug: "lumen-smart-desk-lamp",
      description:
        "App-controlled desk lamp with tunable white, 16M colors, and a built-in wireless charging pad. Wake-up light and focus modes included.",
      price: 3499,
      compareAtPrice: 4499,
      category: "home-living",
      brand: "lumen",
      stock: 150,
      featured: true,
      rating: 4.3,
      ratingCount: 96,
      tags: ["lighting", "smart-home", "desk"],
      specs: [
        { key: "Brightness", value: "800 lumens" },
        { key: "Charging", value: "10W Qi" },
        { key: "Control", value: "App + Voice" },
      ],
    },
    {
      name: "Nova 4K Action Camera",
      slug: "nova-4k-action-camera",
      description:
        "Rugged, waterproof action cam shooting stabilized 4K60 video. Comes with mounts, and a touchscreen for effortless framing.",
      price: 11999,
      compareAtPrice: 14999,
      category: "electronics",
      brand: "nova",
      stock: 65,
      trending: true,
      rating: 4.5,
      ratingCount: 187,
      tags: ["camera", "4k", "outdoor"],
      specs: [
        { key: "Video", value: "4K @ 60fps" },
        { key: "Waterproof", value: "10 m" },
        { key: "Stabilization", value: "HyperSteady" },
      ],
    },
    {
      name: "Aether Merino Wool Sweater",
      slug: "aether-merino-wool-sweater",
      description:
        "Ultra-soft 100% merino wool crewneck that regulates temperature and resists odor. A timeless layer for every season.",
      price: 4299,
      compareAtPrice: 5499,
      category: "fashion",
      brand: "aether",
      stock: 90,
      featured: true,
      rating: 4.2,
      ratingCount: 74,
      tags: ["apparel", "wool", "winter"],
      specs: [
        { key: "Material", value: "100% Merino wool" },
        { key: "Fit", value: "Regular" },
        { key: "Care", value: "Machine washable" },
      ],
      variants: [
        { name: "S / Charcoal", options: { size: "S", color: "Charcoal" }, stock: 20 },
        { name: "M / Charcoal", options: { size: "M", color: "Charcoal" }, stock: 30 },
        { name: "L / Navy", options: { size: "L", color: "Navy" }, stock: 40 },
      ],
    },
    {
      name: "Zephyr Leather Weekender Bag",
      slug: "zephyr-leather-weekender-bag",
      description:
        "Full-grain leather duffel with a spacious main compartment, dedicated shoe pocket, and a detachable padded shoulder strap.",
      price: 8999,
      category: "accessories",
      brand: "zephyr",
      stock: 45,
      rating: 4.8,
      ratingCount: 51,
      tags: ["bag", "leather", "travel"],
      specs: [
        { key: "Material", value: "Full-grain leather" },
        { key: "Capacity", value: "35 L" },
        { key: "Dimensions", value: "50 × 25 × 25 cm" },
      ],
    },
    {
      name: "Lumen Ceramic Pour-Over Coffee Set",
      slug: "lumen-pour-over-coffee-set",
      description:
        "A minimalist ceramic dripper and matching 600ml carafe for a clean, bright pour-over. Includes 50 natural paper filters.",
      price: 2299,
      compareAtPrice: 2999,
      category: "home-living",
      brand: "lumen",
      stock: 130,
      rating: 4.1,
      ratingCount: 63,
      tags: ["kitchen", "coffee", "ceramic"],
      specs: [
        { key: "Material", value: "Stoneware ceramic" },
        { key: "Capacity", value: "600 ml" },
        { key: "Includes", value: "50 filters" },
      ],
    },
    {
      name: "Aether Polarized Sunglasses",
      slug: "aether-polarized-sunglasses",
      description:
        "Lightweight acetate frames with polarized, UV400 lenses that cut glare and enhance contrast. Includes a hard case and cloth.",
      price: 3199,
      compareAtPrice: 3999,
      category: "accessories",
      brand: "aether",
      stock: 110,
      trending: true,
      rating: 4.0,
      ratingCount: 88,
      tags: ["eyewear", "polarized", "summer"],
      specs: [
        { key: "Lens", value: "Polarized UV400" },
        { key: "Frame", value: "Acetate" },
        { key: "Weight", value: "28 g" },
      ],
    },
    {
      name: "Zephyr Trail Backpack 30L",
      slug: "zephyr-trail-backpack-30l",
      description:
        "Weather-resistant hiking backpack with a ventilated back panel, hydration sleeve, and load-lifter straps for long days on the trail.",
      price: 4799,
      compareAtPrice: 5999,
      category: "accessories",
      brand: "zephyr",
      stock: 70,
      featured: true,
      rating: 4.6,
      ratingCount: 129,
      tags: ["outdoor", "hiking", "backpack"],
      specs: [
        { key: "Capacity", value: "30 L" },
        { key: "Weight", value: "980 g" },
        { key: "Material", value: "Ripstop nylon" },
      ],
    },
    {
      name: "Nova Mechanical Keyboard",
      slug: "nova-mechanical-keyboard",
      description:
        "Hot-swappable 75% mechanical keyboard with gasket mount, PBT keycaps, and per-key RGB. Wireless, Bluetooth, and USB-C.",
      price: 7499,
      compareAtPrice: 8999,
      category: "electronics",
      brand: "nova",
      stock: 85,
      trending: true,
      rating: 4.7,
      ratingCount: 203,
      tags: ["keyboard", "mechanical", "gaming"],
      specs: [
        { key: "Layout", value: "75%" },
        { key: "Switches", value: "Hot-swappable" },
        { key: "Connectivity", value: "BT / 2.4G / USB-C" },
      ],
    },
    {
      name: "Lumen Organic Cotton Bath Towel Set",
      slug: "lumen-cotton-bath-towel-set",
      description:
        "A plush set of 4 GOTS-certified organic cotton towels — quick-drying, ultra-absorbent, and gentle on skin.",
      price: 2799,
      compareAtPrice: 3499,
      category: "home-living",
      brand: "lumen",
      stock: 160,
      rating: 4.3,
      ratingCount: 77,
      tags: ["bath", "cotton", "home"],
      specs: [
        { key: "Material", value: "Organic cotton" },
        { key: "GSM", value: "600" },
        { key: "Set", value: "4 pieces" },
      ],
    },
  ];

  const createdProducts: { id: string; slug: string }[] = [];

  for (const p of products) {
    const created = await prisma.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        description: p.description,
        price: p.price,
        compareAtPrice: p.compareAtPrice,
        sku: `SKU-${p.slug.toUpperCase().replace(/-/g, "").slice(0, 12)}`,
        categoryId: categories[p.category].id,
        brandId: brands[p.brand].id,
        isFeatured: p.featured ?? false,
        isTrending: p.trending ?? false,
        tags: p.tags,
        specifications: p.specs,
        ratingAverage: p.rating,
        ratingCount: p.ratingCount,
        images: {
          create: [
            { url: img(`${p.slug}-1`), alt: p.name, position: 0 },
            { url: img(`${p.slug}-2`), alt: `${p.name} alternate`, position: 1 },
            { url: img(`${p.slug}-3`), alt: `${p.name} detail`, position: 2 },
          ],
        },
      },
    });
    createdProducts.push({ id: created.id, slug: created.slug });

    if (p.variants?.length) {
      for (const v of p.variants) {
        const variant = await prisma.productVariant.create({
          data: {
            productId: created.id,
            name: v.name,
            sku: `${created.slug}-${v.name}`.toUpperCase().replace(/[^A-Z0-9]/g, "-").slice(0, 40),
            price: v.price,
            options: v.options,
          },
        });
        await prisma.inventory.create({
          data: { variantId: variant.id, quantity: v.stock },
        });
      }
    } else {
      // Product-level stock when there are no variants.
      await prisma.inventory.create({
        data: { productId: created.id, quantity: p.stock },
      });
    }
  }

  // ---- Reviews -----------------------------------------------------------
  const firstProduct = createdProducts[0];
  await prisma.review.create({
    data: {
      productId: firstProduct.id,
      userId: customer.id,
      rating: 5,
      title: "Fantastic sound and comfort",
      comment: "The noise cancelling is superb on flights. Battery easily lasts a week for me.",
      isVerifiedPurchase: true,
    },
  });

  // ---- Coupons -----------------------------------------------------------
  await prisma.coupon.createMany({
    data: [
      {
        code: "WELCOME10",
        description: "10% off your first order",
        type: "PERCENTAGE",
        value: 10,
        minOrderAmount: 999,
        maxDiscount: 1000,
        usageLimit: 1000,
        perUserLimit: 1,
        isActive: true,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 60),
      },
      {
        code: "FLAT500",
        description: "₹500 off orders above ₹4999",
        type: "FIXED",
        value: 500,
        minOrderAmount: 4999,
        usageLimit: 500,
        isActive: true,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
      },
    ],
  });

  console.log(
    `✅ Seeded: ${products.length} products, ${categoryData.length} categories, ` +
      `${brandData.length} brands, 2 coupons, 2 users (admin@nextshop.dev / customer@nextshop.dev).`,
  );
}

async function run() {
  await reset();
  await seed();
}

run()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("❌ Seed failed:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
