import "dotenv/config";
import { count } from "drizzle-orm";
import { db, pool } from "./index";
import {
  categories,
  orderItems,
  orders,
  products,
  reviews,
  users,
  vendors,
} from "./schema";
import { hashPassword } from "../lib/auth";

const img = (id: number, ext = "jpeg") =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.${ext}?auto=compress&cs=tinysrgb&w=900&h=900&fit=crop`;

const banner = (id: number, ext = "jpeg") =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.${ext}?auto=compress&cs=tinysrgb&w=1400&h=500&fit=crop`;

async function main() {
  const existing = await db.select({ value: count() }).from(products);
  if (Number(existing[0]?.value ?? 0) > 0) {
    console.log("Seed data already present — skipping.");
    await pool.end();
    return;
  }

  console.log("Seeding Daily Ads Marketplace…");
  const password = hashPassword("password123");
  const vendorPassword = hashPassword("vendor1234");
  const adminPassword = hashPassword("admin1234");

  const [admin, buyer] = await db
    .insert(users)
    .values([
      { name: "Daily Ads Admin", email: "admin@dailyads.ng", passwordHash: adminPassword, role: "admin", phone: "+234 801 000 0001" },
      { name: "Ada Okafor", email: "buyer@dailyads.ng", passwordHash: password, role: "buyer", phone: "+234 802 345 6789" },
    ])
    .returning();

  const vendorSeeds = [
    { storeName: "TechNova Electronics", slug: "technova-electronics", email: "technova@dailyads.ng", tagline: "Genuine gadgets with 1-year warranty", location: "Ikeja, Lagos", bannerId: 18311088, rating: 48, reviews: 412, description: "TechNova is Nigeria's trusted destination for genuine phones, laptops and audio gear. Every item ships with a manufacturer warranty and free 24-hour delivery within Lagos." },
    { storeName: "GadgetHub NG", slug: "gadgethub-ng", email: "gadgethub@dailyads.ng", tagline: "Smart living, smarter prices", location: "Wuse, Abuja", bannerId: 8346914, rating: 45, reviews: 268, description: "GadgetHub curates everyday smart accessories — from power banks to smartwatches — at prices that make sense. Nationwide delivery in 2-4 working days." },
    { storeName: "Amara Fashion House", slug: "amara-fashion-house", email: "amara@dailyads.ng", tagline: "Effortless style, made in Nigeria", location: "Lekki, Lagos", bannerId: 18533668, rating: 47, reviews: 190, description: "Amara Fashion House blends contemporary silhouettes with proudly Nigerian fabric. Designed and tailored in Lekki, delivered nationwide." },
    { storeName: "UrbanKicks", slug: "urbankicks", email: "urbankicks@dailyads.ng", tagline: "Step into your next chapter", location: "Yaba, Lagos", bannerId: 33597709, rating: 46, reviews: 143, description: "Sneakers, loafers and leather classics for men and women. 100% authentic, with a 7-day size exchange guarantee." },
    { storeName: "Kito Home & Living", slug: "kito-home-living", email: "kito@dailyads.ng", tagline: "Make your house a home", location: "Port Harcourt, Rivers", bannerId: 31213891, rating: 46, reviews: 221, description: "Furniture, cookware and decor for modern Nigerian homes. Kito handles delivery, assembly and after-sales care." },
    { storeName: "GlowLab Beauty", slug: "glowlab-beauty", email: "glowlab@dailyads.ng", tagline: "Dermatologist-approved glow", location: "Enugu", bannerId: 3750640, rating: 49, reviews: 336, description: "Clean, clinically tested skincare made for melanin-rich skin. Cruelty free and formulated in small batches." },
    { storeName: "FreshBasket Grocers", slug: "freshbasket-grocers", email: "freshbasket@dailyads.ng", tagline: "Farm to doorstep in 24 hours", location: "Ibadan, Oyo", bannerId: 33622710, rating: 48, reviews: 512, description: "Fresh fruits, vegetables and pantry staples sourced directly from Nigerian farms. Cold-chain handled from farm to your doorstep." },
    { storeName: "LittleSprout Kids", slug: "littlesprout-kids", email: "littlesprout@dailyads.ng", tagline: "Safe, fun and built to last", location: "Abuja", bannerId: 7738663, rating: 45, reviews: 118, description: "Thoughtfully selected baby essentials and developmental toys. Every product is safety-tested and parent-approved." },
  ];

  const vendorUsers = await db
    .insert(users)
    .values(
      vendorSeeds.map((vendor) => ({
        name: `${vendor.storeName} Manager`,
        email: vendor.email,
        passwordHash: vendorPassword,
        role: "vendor",
      })),
    )
    .returning();

  const vendorRows = await db
    .insert(vendors)
    .values(
      vendorSeeds.map((vendor, index) => ({
        userId: vendorUsers[index].id,
        storeName: vendor.storeName,
        slug: vendor.slug,
        tagline: vendor.tagline,
        description: vendor.description,
        bannerUrl: banner(vendor.bannerId),
        location: vendor.location,
        status: "approved",
        ratingScore: vendor.rating,
        reviewCount: vendor.reviews,
      })),
    )
    .returning();

  const categorySeeds = [
    { name: "Phones & Tablets", slug: "phones-tablets", icon: "📱", tagline: "Latest devices, real warranties", imageUrl: img(18311092), sortOrder: 1 },
    { name: "Audio & Wearables", slug: "audio-wearables", icon: "🎧", tagline: "Sound that moves with you", imageUrl: img(18311089), sortOrder: 2 },
    { name: "Computing", slug: "computing", icon: "💻", tagline: "Work and play, faster", imageUrl: img(4533076), sortOrder: 3 },
    { name: "Fashion", slug: "fashion", icon: "👗", tagline: "Everyday icons & occasion wear", imageUrl: img(6342786), sortOrder: 4 },
    { name: "Home & Kitchen", slug: "home-kitchen", icon: "🏠", tagline: "Upgrade every corner", imageUrl: img(31213891), sortOrder: 5 },
    { name: "Beauty & Health", slug: "beauty-health", icon: "💄", tagline: "Glow, curated by experts", imageUrl: img(39281912), sortOrder: 6 },
    { name: "Groceries", slug: "groceries", icon: "🥬", tagline: "Fresh from Nigerian farms", imageUrl: img(33622710), sortOrder: 7 },
    { name: "Baby & Toys", slug: "baby-toys", icon: "🧸", tagline: "Little ones, big smiles", imageUrl: img(7738663), sortOrder: 8 },
  ];

  const categoryRows = await db.insert(categories).values(categorySeeds).returning();
  const cat = (slug: string) => categoryRows.find((row) => row.slug === slug)!.id;
  const ven = (slug: string) => vendorRows.find((row) => row.slug === slug)!.id;

  type Seed = {
    name: string;
    slug: string;
    brand: string;
    category: string;
    vendor: string;
    price: number;
    comparePrice: number;
    stock: number;
    sold: number;
    rating: number;
    reviewCount: number;
    imageId: number;
    galleryIds?: number[];
    ext?: string;
    deal?: boolean;
    featured?: boolean;
    description: string;
    highlights: string[];
    daysAgo?: number;
  };

  const catalogue: Seed[] = [
    // Phones & Tablets
    { name: "Samsung Galaxy A55 5G — 256GB / 8GB RAM", slug: "samsung-galaxy-a55-5g-256gb", brand: "Samsung", category: "phones-tablets", vendor: "technova-electronics", price: 585000, comparePrice: 660000, stock: 24, sold: 312, rating: 47, reviewCount: 128, imageId: 18311092, galleryIds: [14979013, 18311088], deal: true, featured: true, daysAgo: 12, description: "The Galaxy A55 pairs a vivid 6.6\" Super AMOLED 120Hz display with a 50MP OIS triple camera and an all-day 5,000mAh battery. Sealed pack with Samsung Nigeria warranty.", highlights: ["6.6\" Super AMOLED, 120Hz", "50MP OIS triple camera", "8GB RAM + 256GB storage", "5,000mAh battery, 25W charging", "1-year Samsung Nigeria warranty"] },
    { name: "Apple iPhone 13 — 128GB, Midnight", slug: "apple-iphone-13-128gb-midnight", brand: "Apple", category: "phones-tablets", vendor: "technova-electronics", price: 899000, comparePrice: 1020000, stock: 11, sold: 198, rating: 48, reviewCount: 94, imageId: 14979013, galleryIds: [11120516, 18311092], featured: true, daysAgo: 20, description: "A15 Bionic performance in a durable aluminium frame with Ceramic Shield. Dual 12MP cameras with Cinematic mode, Face ID and iOS 18 ready.", highlights: ["6.1\" Super Retina XDR", "A15 Bionic chip", "Dual 12MP camera system", "Face ID & MagSafe", "Battery health 100%, sealed pack"] },
    { name: "Xiaomi Redmi Note 13 Pro — 256GB", slug: "xiaomi-redmi-note-13-pro-256gb", brand: "Xiaomi", category: "phones-tablets", vendor: "gadgethub-ng", price: 379000, comparePrice: 429000, stock: 40, sold: 421, rating: 45, reviewCount: 76, imageId: 9956763, galleryIds: [29765803], featured: true, daysAgo: 8, description: "A 200MP camera flagship without the flagship price. The Redmi Note 13 Pro adds 67W turbo charging and a silky 120Hz AMOLED display.", highlights: ["200MP OIS main camera", "67W turbo charging", "120Hz AMOLED display", "256GB storage + 8GB RAM", "Global version, dual SIM"] },
    { name: "Oraimo 20,000mAh Fast Charging Power Bank", slug: "oraimo-20000mah-power-bank", brand: "Oraimo", category: "phones-tablets", vendor: "gadgethub-ng", price: 28500, comparePrice: 35000, stock: 120, sold: 890, rating: 46, reviewCount: 210, imageId: 29765803, deal: true, daysAgo: 30, description: "Charge a phone up to four times on a single top-up. Dual USB outputs, USB-C input and smart heat protection in a travel-friendly shell.", highlights: ["20,000mAh capacity", "22.5W fast charge", "Dual USB-A + USB-C", "LED charge indicator", "12-month replacement warranty"] },
    { name: "Tecno Spark 20 — 128GB, Magic Skin Green", slug: "tecno-spark-20-128gb", brand: "Tecno", category: "phones-tablets", vendor: "technova-electronics", price: 189000, comparePrice: 215000, stock: 33, sold: 260, rating: 44, reviewCount: 58, imageId: 30909364, daysAgo: 16, description: "A dependable everyday phone with a 6.6\" 90Hz screen, 50MP camera and 5,000mAh battery. Great value for students and first-time smartphone owners.", highlights: ["6.6\" 90Hz display", "50MP dual camera", "128GB storage + 8GB RAM", "5,000mAh battery", "Free case and screen protector"] },
    // Audio & Wearables
    { name: "SoundPulse ANC Wireless Over-Ear Headphones", slug: "soundpulse-anc-wireless-headphones", brand: "SoundPulse", category: "audio-wearables", vendor: "technova-electronics", price: 42500, comparePrice: 55000, stock: 60, sold: 502, rating: 46, reviewCount: 143, imageId: 18311089, galleryIds: [9956763, 8346914], deal: true, featured: true, daysAgo: 6, description: "Hybrid active noise cancellation, 40mm drivers and 45 hours of playback. Memory-foam cups keep long commutes comfortable.", highlights: ["Hybrid ANC up to -35dB", "45-hour battery life", "Bluetooth 5.3 multipoint", "USB-C fast charge", "Foldable travel design"] },
    { name: "FitTrack Pro Smartwatch Series 9", slug: "fittrack-pro-smartwatch-series-9", brand: "FitTrack", category: "audio-wearables", vendor: "gadgethub-ng", price: 38900, comparePrice: 49000, stock: 45, sold: 388, rating: 45, reviewCount: 121, imageId: 31696749, galleryIds: [179908], deal: false, featured: true, daysAgo: 10, description: "Track 120 workouts, blood oxygen, sleep and heart rate on a 1.9\" AMOLED display. Bluetooth calling and 7-day battery.", highlights: ["1.9\" AMOLED always-on display", "Bluetooth calling", "SpO2 & heart-rate tracking", "IP68 water resistant", "Works with iOS & Android"] },
    { name: "BassBoom Portable Bluetooth Speaker", slug: "bassboom-portable-bluetooth-speaker", brand: "BassBoom", category: "audio-wearables", vendor: "gadgethub-ng", price: 24500, comparePrice: 32000, stock: 74, sold: 612, rating: 44, reviewCount: 87, imageId: 8346914, deal: true, daysAgo: 22, description: "Room-filling bass in a splash-proof body. Pair two speakers for stereo sound, and keep the party going for 18 hours.", highlights: ["20W stereo output", "IPX6 splash proof", "18-hour playtime", "TWS stereo pairing", "AUX, TF card & USB input"] },
    { name: "StudioCam 4K Action Camera with Accessory Kit", slug: "studiocam-4k-action-camera", brand: "StudioCam", category: "audio-wearables", vendor: "technova-electronics", price: 155000, comparePrice: 189000, stock: 15, sold: 64, rating: 47, reviewCount: 22, imageId: 31696749, daysAgo: 40, description: "Shoot stabilised 4K/60fps footage underwater and on the move. Includes waterproof housing, two batteries and a mounting kit.", highlights: ["4K 60fps + EIS", "10m waterproof housing", "2.0\" touch screen", "Dual batteries included", "Full mount accessory kit"] },
    // Computing
    { name: "Lenovo IdeaPad Slim 3 — Core i5 / 8GB / 512GB SSD", slug: "lenovo-ideapad-slim-3-core-i5", brand: "Lenovo", category: "computing", vendor: "technova-electronics", price: 689000, comparePrice: 749000, stock: 14, sold: 87, rating: 46, reviewCount: 35, imageId: 4533076, galleryIds: [3568521, 62689], featured: true, daysAgo: 14, description: "A slim, aluminium-finish laptop for work and study. 13th-gen Intel Core i5, backlit keyboard and a 15.6\" full-HD display.", highlights: ["Intel Core i5-1335U", "8GB DDR4 (upgradable)", "512GB NVMe SSD", "15.6\" FHD anti-glare", "Windows 11 Home + 1-year warranty"] },
    { name: "HP 15 Laptop — Ryzen 5 / 16GB / 512GB SSD", slug: "hp-15-laptop-ryzen-5-16gb", brand: "HP", category: "computing", vendor: "gadgethub-ng", price: 825000, comparePrice: 899000, stock: 9, sold: 52, rating: 46, reviewCount: 19, imageId: 3568521, daysAgo: 18, description: "Multitask without slowdown with 16GB of RAM and AMD Ryzen 5 power. Includes HP fast-charge and a full-size keyboard.", highlights: ["AMD Ryzen 5 7530U", "16GB DDR4 RAM", "512GB SSD storage", "15.6\" FHD display", "Fingerprint reader"] },
    { name: "Apple MacBook Air M2 — 13.6\" / 256GB", slug: "apple-macbook-air-m2-256gb", brand: "Apple", category: "computing", vendor: "technova-electronics", price: 1450000, comparePrice: 1590000, stock: 7, sold: 43, rating: 49, reviewCount: 18, imageId: 62689, galleryIds: [18311088], featured: true, daysAgo: 5, description: "The M2 MacBook Air delivers 18-hour battery life in a fanless 1.24kg chassis. Perfect for creators, students and founders on the move.", highlights: ["Apple M2 8-core CPU", "8GB unified memory", "256GB SSD", "13.6\" Liquid Retina display", "MagSafe + 2x Thunderbolt"] },
    { name: "Wireless Keyboard & Silent Mouse Combo", slug: "wireless-keyboard-mouse-combo", brand: "Daily Tech", category: "computing", vendor: "gadgethub-ng", price: 18500, comparePrice: 24000, stock: 110, sold: 344, rating: 43, reviewCount: 64, imageId: 4765366, deal: true, daysAgo: 26, description: "A quiet, low-profile keyboard and ergonomic mouse sharing one USB receiver. 18-month battery life on a single set of cells.", highlights: ["2.4GHz wireless", "Silent keys & clicks", "Plug-and-play USB receiver", "18-month battery life", "Nano receiver storage slot"] },
    // Fashion
    { name: "Everyday Oversized Cotton Sweatshirt", slug: "everyday-oversized-cotton-sweatshirt", brand: "Amara", category: "fashion", vendor: "amara-fashion-house", price: 15900, comparePrice: 22000, stock: 58, sold: 476, rating: 45, reviewCount: 132, imageId: 6342786, galleryIds: [34976479], deal: true, featured: true, daysAgo: 4, description: "Heavyweight brushed cotton with a relaxed drop-shoulder cut. Unisex, pre-shrunk and available in three earthy tones.", highlights: ["100% brushed cotton", "Relaxed oversized fit", "Unisex sizing S—XXL", "Machine washable", "Made in Lagos"] },
    { name: "Amara Ankara Print Wrap Dress", slug: "amara-ankara-print-wrap-dress", brand: "Amara", category: "fashion", vendor: "amara-fashion-house", price: 28900, comparePrice: 38000, stock: 32, sold: 214, rating: 47, reviewCount: 61, imageId: 18533668, galleryIds: [3808229], daysAgo: 9, description: "A hand-tailored wrap dress in vibrant Ankara cotton. Adjustable tie waist flatters every silhouette — office to owambe.", highlights: ["Authentic Ankara cotton", "Adjustable wrap silhouette", "Fully lined bodice", "Hidden side pockets", "Tailored in Lekki"] },
    { name: "Denim & Sneaker Weekend Set", slug: "denim-sneaker-weekend-set", brand: "Amara", category: "fashion", vendor: "amara-fashion-house", price: 34500, comparePrice: 42000, stock: 26, sold: 143, rating: 44, reviewCount: 38, imageId: 34976479, daysAgo: 15, description: "Straight-leg stretch denim paired with an easy slip-on sneaker. The weekend uniform that goes with everything.", highlights: ["Stretch straight-leg denim", "Slip-on canvas sneaker", "Set includes sunglasses", "Sizes 30—40", "Free size exchange"] },
    { name: "Premium Leather Tote Handbag", slug: "premium-leather-tote-handbag", brand: "Amara", category: "fashion", vendor: "amara-fashion-house", price: 46500, comparePrice: 58000, stock: 19, sold: 267, rating: 48, reviewCount: 98, imageId: 3808229, galleryIds: [6342786], deal: true, featured: true, daysAgo: 3, description: "Full-grain leather tote with a suede-lined interior, laptop sleeve and detachable strap. Hand-finished edges, built to age beautifully.", highlights: ["Full-grain leather", "Fits a 14\" laptop", "Suede-lined interior", "Detachable shoulder strap", "Gold-tone hardware"] },
    { name: "Men's Oxford Leather Shoes", slug: "mens-oxford-leather-shoes", brand: "UrbanKicks", category: "fashion", vendor: "urbankicks", price: 52000, comparePrice: 65000, stock: 22, sold: 118, rating: 46, reviewCount: 41, imageId: 19166246, daysAgo: 21, description: "Hand-stitched Oxfords in polished calf leather with a cushioned insole. Wedding, boardroom and Sunday-best ready.", highlights: ["Genuine calf leather", "Blake-stitched sole", "Cushioned memory insole", "Sizes 40—46", "Shoe bag included"] },
    { name: "AirStride High-Top Sneakers", slug: "airstride-high-top-sneakers", brand: "UrbanKicks", category: "fashion", vendor: "urbankicks", price: 38500, comparePrice: 47000, stock: 34, sold: 392, rating: 45, reviewCount: 87, imageId: 28488349, galleryIds: [19882433], deal: true, featured: true, daysAgo: 7, description: "Retro court high-tops with a padded collar and grippy rubber outsole. Unisex sizing, true to fit.", highlights: ["Retro court silhouette", "Padded ankle collar", "Durable rubber outsole", "Unisex sizes 36—45", "7-day size exchange"] },
    { name: "Urban Runner Mesh Sneakers", slug: "urban-runner-mesh-sneakers", brand: "UrbanKicks", category: "fashion", vendor: "urbankicks", price: 29500, comparePrice: 38000, stock: 41, sold: 289, rating: 44, reviewCount: 55, imageId: 33597709, daysAgo: 11, description: "Breathable knit uppers on a lightweight foam midsole. Built for the gym but styled for the street.", highlights: ["Breathable knit upper", "EVA foam midsole", "Anti-slip outsole", "Only 240g per shoe", "Unisex sizes 38—46"] },
    { name: "Classic Grey Canvas Trainers", slug: "classic-grey-canvas-trainers", brand: "UrbanKicks", category: "fashion", vendor: "urbankicks", price: 26900, comparePrice: 34000, stock: 47, sold: 176, rating: 43, reviewCount: 29, imageId: 1464625, deal: true, daysAgo: 24, description: "The everyday canvas trainer with vulcanised rubber soles and metal eyelets. Goes with denim, chinos and everything between.", highlights: ["Heavy canvas upper", "Vulcanised rubber sole", "Metal eyelets", "Unisex sizes 38—45", "Machine washable"] },
    // Home & Kitchen
    { name: "7-Piece Nonstick Cookware Set", slug: "7-piece-nonstick-cookware-set", brand: "Kito", category: "home-kitchen", vendor: "kito-home-living", price: 68900, comparePrice: 89000, stock: 28, sold: 331, rating: 46, reviewCount: 112, imageId: 36552082, ext: "png", galleryIds: [16927367, 5556176], deal: true, featured: true, daysAgo: 13, description: "Granite-coated pots and pans with tempered glass lids and stay-cool handles. Suitable for gas, electric and induction hobs.", highlights: ["Granite nonstick coating", "Induction compatible", "Tempered glass lids", "Stay-cool bakelite handles", "Dishwasher safe"] },
    { name: "Kito Espresso Coffee Machine", slug: "kito-espresso-coffee-machine", brand: "Kito", category: "home-kitchen", vendor: "kito-home-living", price: 189000, comparePrice: 225000, stock: 12, sold: 96, rating: 48, reviewCount: 44, imageId: 36573009, featured: true, daysAgo: 17, description: "Barista-grade espresso at home with 20-bar pressure, a steam wand and a 1.5L removable tank. Includes single and double baskets.", highlights: ["20-bar Italian pump", "Steam wand for milk frothing", "1.5L removable water tank", "Cup warmer plate", "Portafilter + 2 baskets"] },
    { name: "Scandinavian 3-Seater Sofa", slug: "scandinavian-3-seater-sofa", brand: "Kito", category: "home-kitchen", vendor: "kito-home-living", price: 459000, comparePrice: 520000, stock: 6, sold: 38, rating: 47, reviewCount: 21, imageId: 11112731, galleryIds: [31213891, 35589991], daysAgo: 28, description: "A neutral, linen-blend sofa with solid beech legs and high-density foam cushions. Delivered assembled in Lagos, Abuja and PH.", highlights: ["Linen-blend upholstery", "Solid beech wood legs", "High-density foam", "Removable cushion covers", "Free assembly & delivery"] },
    { name: "Wooden Accent Armchair", slug: "wooden-accent-armchair", brand: "Kito", category: "home-kitchen", vendor: "kito-home-living", price: 165000, comparePrice: 195000, stock: 17, sold: 74, rating: 45, reviewCount: 17, imageId: 35589991, galleryIds: [11112735], deal: true, daysAgo: 19, description: "A sculptural oak armchair with a deep seat and removable cushion. A reading corner hero that fits compact apartments.", highlights: ["Solid oak frame", "Removable cotton cushion", "Compact 72cm width", "Easy 10-minute assembly", "5-year frame warranty"] },
    { name: "Modern Leather 3-Seater Sofa", slug: "modern-leather-3-seater-sofa", brand: "Kito", category: "home-kitchen", vendor: "kito-home-living", price: 525000, comparePrice: 610000, stock: 4, sold: 22, rating: 48, reviewCount: 11, imageId: 17264274, daysAgo: 34, description: "Top-grain leather with a kiln-dried hardwood frame. Ages into a beautiful patina and seats three comfortably.", highlights: ["Top-grain leather", "Kiln-dried hardwood frame", "High-resilience foam", "2m wide footprint", "White-glove delivery"] },
    { name: "Ceramic Dinner Set — 24 Pieces", slug: "ceramic-dinner-set-24-pieces", brand: "Kito", category: "home-kitchen", vendor: "kito-home-living", price: 42500, comparePrice: 55000, stock: 38, sold: 201, rating: 45, reviewCount: 63, imageId: 5556176, galleryIds: [32269119], deal: true, daysAgo: 23, description: "Service for six in chip-resistant stoneware: dinner plates, side plates, bowls and mugs. Microwave and dishwasher safe.", highlights: ["24-piece service for 6", "Chip-resistant stoneware", "Microwave & dishwasher safe", "Stackable design", "Gift-boxed"] },
    // Beauty & Health
    { name: "GlowLab 10% Niacinamide Serum 30ml", slug: "glowlab-niacinamide-serum-30ml", brand: "GlowLab", category: "beauty-health", vendor: "glowlab-beauty", price: 12500, comparePrice: 16500, stock: 140, sold: 1280, rating: 48, reviewCount: 402, imageId: 38822007, galleryIds: [39281912, 39392892], deal: true, featured: true, daysAgo: 2, description: "A lightweight serum that visibly fades dark spots and refines pores in 4 weeks. Non-comedogenic and fragrance free.", highlights: ["10% niacinamide + 1% zinc", "Fades dark spots & blemishes", "Fragrance free, pH balanced", "Suitable for all skin types", "Dermatologist tested"] },
    { name: "Vitamin C Brightening Duo", slug: "vitamin-c-brightening-duo", brand: "GlowLab", category: "beauty-health", vendor: "glowlab-beauty", price: 28500, comparePrice: 36000, stock: 76, sold: 542, rating: 47, reviewCount: 188, imageId: 39281912, galleryIds: [39281910], featured: true, daysAgo: 6, description: "15% stabilised vitamin C serum plus a hydrating day cream. Together they even tone, boost radiance and defend against pollution.", highlights: ["15% stabilised vitamin C", "SPF-friendly day cream", "Brightens in 14 days", "Airless pump bottles", "Cruelty free"] },
    { name: "Hydrating Rosewater Toner 200ml", slug: "hydrating-rosewater-toner-200ml", brand: "GlowLab", category: "beauty-health", vendor: "glowlab-beauty", price: 9500, comparePrice: 12500, stock: 96, sold: 733, rating: 46, reviewCount: 204, imageId: 39281910, galleryIds: [39281882], daysAgo: 12, description: "Steam-distilled rosewater with hyaluronic acid to calm and rehydrate after cleansing. Alcohol free and safe for sensitive skin.", highlights: ["Pure steam-distilled rosewater", "Hyaluronic acid + glycerin", "Alcohol & paraben free", "Toner or setting mist", "Suitable for sensitive skin"] },
    { name: "Shea & Cocoa Body Butter 250g", slug: "shea-cocoa-body-butter-250g", brand: "GlowLab", category: "beauty-health", vendor: "glowlab-beauty", price: 8500, comparePrice: 11000, stock: 132, sold: 968, rating: 49, reviewCount: 311, imageId: 39512971, galleryIds: [39524227], deal: true, daysAgo: 1, description: "Whipped unrefined shea butter with cocoa and vitamin E. 48-hour moisture for elbows, knees and everything in between.", highlights: ["Unrefined Nigerian shea", "Cocoa butter + vitamin E", "48-hour moisture", "No mineral oil", "Family size 250g"] },
    { name: "Luxe Perfume Gift Trio", slug: "luxe-perfume-gift-trio", brand: "GlowLab", category: "beauty-health", vendor: "glowlab-beauty", price: 34500, comparePrice: 44000, stock: 29, sold: 187, rating: 47, reviewCount: 72, imageId: 3750640, galleryIds: [24602077], featured: true, daysAgo: 26, description: "Three 30ml eau de parfums — Amber Oud, Citrus Bloom and Velvet Rose — in a keepsake gift box. Long-wearing and unisex.", highlights: ["3 x 30ml eau de parfum", "6-8 hour wear", "Unisex scent profiles", "Keepsake gift box", "Alcohol-denat free blend"] },
    // Groceries
    { name: "Fresh Apple Basket — 2kg", slug: "fresh-apple-basket-2kg", brand: "FreshBasket", category: "groceries", vendor: "freshbasket-grocers", price: 8500, comparePrice: 10500, stock: 85, sold: 1420, rating: 47, reviewCount: 286, imageId: 220911, deal: true, daysAgo: 1, description: "Crisp, sweet red apples hand-picked and packed the same morning. Perfect for lunchboxes and fruit bowls.", highlights: ["2kg premium red apples", "Hand-picked same day", "Cold-chain delivered", "Pesticide tested", "Farm-to-door in 24 hours"] },
    { name: "Farm Fresh Pineapples — Pack of 3", slug: "farm-fresh-pineapples-pack-of-3", brand: "FreshBasket", category: "groceries", vendor: "freshbasket-grocers", price: 6500, comparePrice: 8000, stock: 64, sold: 834, rating: 46, reviewCount: 174, imageId: 39648371, galleryIds: [39648368], deal: true, daysAgo: 2, description: "Naturally sweet, sun-ripened pineapples from Edo State farms. Picked at peak sugar and shipped within 24 hours.", highlights: ["Pack of 3 whole pineapples", "Sun-ripened, extra sweet", "Sourced from Edo State", "No artificial ripening", "Freshness guarantee"] },
    { name: "Weekly Veggie Box — Family Size", slug: "weekly-veggie-box-family-size", brand: "FreshBasket", category: "groceries", vendor: "freshbasket-grocers", price: 18500, comparePrice: 24000, stock: 42, sold: 612, rating: 48, reviewCount: 198, imageId: 33622710, galleryIds: [9070116], featured: true, daysAgo: 3, description: "Tomatoes, peppers, onions, greens, carrots and more — enough fresh produce to feed a family of four for a week.", highlights: ["12+ seasonal vegetables", "Feeds a family of four", "Lagos next-day delivery", "No preservatives", "Swap items any week"] },
    { name: "Family Grocery Essentials Bundle", slug: "family-grocery-essentials-bundle", brand: "FreshBasket", category: "groceries", vendor: "freshbasket-grocers", price: 42500, comparePrice: 52000, stock: 31, sold: 328, rating: 46, reviewCount: 96, imageId: 9070116, galleryIds: [9070106], daysAgo: 8, description: "Rice, oil, tomato paste, seasoning, pasta and milk — one cart, one week of meals sorted at a bundle price.", highlights: ["10kg premium rice", "5L vegetable oil", "Pantry staples bundle", "Save 18% vs individual", "Same-day dispatch"] },
    { name: "Premium Fruit Hamper", slug: "premium-fruit-hamper", brand: "FreshBasket", category: "groceries", vendor: "freshbasket-grocers", price: 26500, comparePrice: 33000, stock: 27, sold: 241, rating: 48, reviewCount: 83, imageId: 12287086, daysAgo: 21, description: "A curated seasonal hamper of grapes, apples, oranges, watermelon and berries. Gift-wrapped and delivered chilled.", highlights: ["8 varieties of seasonal fruit", "Gift basket presentation", "Chilled delivery", "Handwritten card included", "Corporate gifting available"] },
    // Baby & Toys
    { name: "Cuddly Crochet Teddy Bear", slug: "cuddly-crochet-teddy-bear", brand: "LittleSprout", category: "baby-toys", vendor: "littlesprout-kids", price: 12500, comparePrice: 16000, stock: 58, sold: 421, rating: 48, reviewCount: 137, imageId: 7738663, deal: true, featured: true, daysAgo: 5, description: "Hand-crocheted in soft cotton yarn with hypoallergenic filling and embroidered eyes. Machine washable, no loose parts.", highlights: ["Hand-crocheted cotton", "Hypoallergenic filling", "Embroidered safety eyes", "Machine washable", "Newborn safe"] },
    { name: "Kids Tableware Set — 6 Pieces", slug: "kids-tableware-set-6-pieces", brand: "LittleSprout", category: "baby-toys", vendor: "littlesprout-kids", price: 9800, comparePrice: 13000, stock: 74, sold: 289, rating: 45, reviewCount: 62, imageId: 20387931, daysAgo: 13, description: "Bamboo-fibre plate, bowl, cup, fork and spoon in cheerful colours. Unbreakable, dishwasher safe and BPA free.", highlights: ["6-piece dining set", "Bamboo fibre, BPA free", "Unbreakable & lightweight", "Dishwasher safe", "Suction-base bowl"] },
    { name: "Little Builder Blocks — 120 Pieces", slug: "little-builder-blocks-120-pieces", brand: "LittleSprout", category: "baby-toys", vendor: "littlesprout-kids", price: 15500, comparePrice: 19500, stock: 46, sold: 372, rating: 47, reviewCount: 108, imageId: 12442773, featured: true, daysAgo: 9, description: "Open-ended building blocks that grow with your child. Rounded edges, non-toxic paint and a sturdy storage tub.", highlights: ["120 colourful pieces", "Non-toxic water-based paint", "Rounded safety edges", "Storage tub included", "Ages 2+"] },
    { name: "Toddler Balance Bike", slug: "toddler-balance-bike", brand: "LittleSprout", category: "baby-toys", vendor: "littlesprout-kids", price: 42500, comparePrice: 52000, stock: 18, sold: 141, rating: 46, reviewCount: 43, imageId: 11782227, deal: true, daysAgo: 16, description: "A lightweight balance bike with adjustable seat and puncture-proof tyres. Builds confidence before pedals.", highlights: ["Adjustable seat & bars", "Puncture-proof EVA tyres", "Only 3.2kg", "Ages 18 months—4 years", "Easy 15-minute assembly"] },
  ];

  const productValues = catalogue.map((item) => {
    const gallery = (item.galleryIds ?? []).map((id) => img(id));
    return {
      vendorId: ven(item.vendor),
      categoryId: cat(item.category),
      name: item.name,
      slug: item.slug,
      brand: item.brand,
      description: item.description,
      highlights: item.highlights,
      price: item.price,
      comparePrice: item.comparePrice,
      stock: item.stock,
      imageUrl: img(item.imageId, item.ext ?? "jpeg"),
      gallery: [img(item.imageId, item.ext ?? "jpeg"), ...gallery],
      ratingScore: item.rating,
      reviewCount: item.reviewCount,
      sold: item.sold,
      isDeal: Boolean(item.deal),
      isFeatured: Boolean(item.featured),
      isActive: true,
      createdAt: new Date(Date.now() - (item.daysAgo ?? 10) * 24 * 60 * 60 * 1000),
    };
  });

  const productRows = await db.insert(products).values(productValues).returning();
  const prod = (slug: string) => productRows.find((row) => row.slug === slug)!;

  const reviewSeeds = [
    { slug: "samsung-galaxy-a55-5g-256gb", name: "Chidi N.", rating: 5, title: "Sealed and genuine", body: "Delivered in 24 hours, sealed pack. Battery easily lasts a full day of calls and camera use." },
    { slug: "samsung-galaxy-a55-5g-256gb", name: "Halima S.", rating: 4, title: "Great screen", body: "The display is gorgeous. Charger is a bit slow but overall a solid phone for the price." },
    { slug: "glowlab-niacinamide-serum-30ml", name: "Tolu A.", rating: 5, title: "My dark spots faded", body: "Four weeks in and the difference is real. No irritation at all and it layers well under sunscreen." },
    { slug: "glowlab-niacinamide-serum-30ml", name: "Blessing E.", rating: 4, title: "Works, but be patient", body: "Takes about 3 weeks to see results. Texture is light and absorbs fast. I'll repurchase." },
    { slug: "soundpulse-anc-wireless-headphones", name: "Emeka O.", rating: 5, title: "Noise cancelling is legit", body: "Used it on a danfo and could barely hear the conductor. Battery is as advertised." },
    { slug: "fresh-apple-basket-2kg", name: "Fatima B.", rating: 5, title: "Very fresh", body: "Apples arrived cold and crisp, none bruised. My kids finished the basket in three days." },
    { slug: "airstride-high-top-sneakers", name: "Samuel K.", rating: 4, title: "True to size", body: "Comfortable from day one. Colour is slightly darker than the photo but still very nice." },
    { slug: "7-piece-nonstick-cookware-set", name: "Ngozi U.", rating: 5, title: "Nothing sticks", body: "Been using it for a month on gas and it still looks new. The lids fit properly too." },
    { slug: "premium-leather-tote-handbag", name: "Yemisi L.", rating: 5, title: "Feels expensive", body: "The leather is soft and the stitching is neat. Fits my laptop and still looks classy." },
    { slug: "cuddly-crochet-teddy-bear", name: "Ifeoma C.", rating: 5, title: "Perfect gift", body: "Bought it for my niece and she hasn't dropped it since. Very well made, no loose threads." },
    { slug: "lenovo-ideapad-slim-3-core-i5", name: "Daniel A.", rating: 4, title: "Fast for the price", body: "Handles my spreadsheets and a dozen browser tabs without lag. Keyboard is comfortable." },
    { slug: "farm-fresh-pineapples-pack-of-3", name: "Rita M.", rating: 5, title: "So sweet", body: "These were riper than what I get at the market. Will order every week." },
  ];

  await db.insert(reviews).values(
    reviewSeeds.map((review, index) => ({
      productId: prod(review.slug).id,
      userId: buyer.id,
      authorName: review.name,
      rating: review.rating,
      title: review.title,
      body: review.body,
      createdAt: new Date(Date.now() - (index + 1) * 36 * 60 * 60 * 1000),
    })),
  );

  const orderPlans = [
    { number: "DAM-104201", status: "delivered", daysAgo: 14, paymentMethod: "card", items: [["samsung-galaxy-a55-5g-256gb", 1], ["soundpulse-anc-wireless-headphones", 1]] },
    { number: "DAM-104202", status: "shipped", daysAgo: 4, paymentMethod: "pay_on_delivery", items: [["glowlab-niacinamide-serum-30ml", 2], ["shea-cocoa-body-butter-250g", 1]] },
    { number: "DAM-104203", status: "processing", daysAgo: 1, paymentMethod: "transfer", items: [["fresh-apple-basket-2kg", 2], ["weekly-veggie-box-family-size", 1]] },
  ];

  for (const plan of orderPlans) {
    const lines = plan.items.map(([slug, qty]) => {
      const product = prod(slug as string);
      const vendor = vendorRows.find((row) => row.id === product.vendorId)!;
      return {
        product,
        quantity: Number(qty),
        vendorName: vendor.storeName,
      };
    });
    const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
    const shippingFee = subtotal >= 150000 ? 0 : 2000;
    const [order] = await db
      .insert(orders)
      .values({
        orderNumber: plan.number,
        userId: buyer.id,
        customerName: "Ada Okafor",
        email: "buyer@dailyads.ng",
        phone: "+234 802 345 6789",
        address: "14B Admiralty Way, Lekki Phase 1",
        city: "Lekki",
        state: "Lagos",
        paymentMethod: plan.paymentMethod,
        subtotal,
        shippingFee,
        total: subtotal + shippingFee,
        status: plan.status,
        notes: "Please call on arrival.",
        createdAt: new Date(Date.now() - plan.daysAgo * 24 * 60 * 60 * 1000),
      })
      .returning();
    await db.insert(orderItems).values(
      lines.map((line) => ({
        orderId: order.id,
        productId: line.product.id,
        vendorId: line.product.vendorId,
        vendorName: line.vendorName,
        name: line.product.name,
        imageUrl: line.product.imageUrl,
        unitPrice: line.product.price,
        quantity: line.quantity,
        status: plan.status,
      })),
    );
  }

  console.log(`Seeded ${categoryRows.length} categories, ${vendorRows.length} vendors and ${productRows.length} products.`);
  console.log(`Admin: admin@dailyads.ng / admin1234`);
  console.log(`Buyer: buyer@dailyads.ng / password123`);
  console.log(`Vendor: technova@dailyads.ng / vendor1234`);
  await pool.end();
}

main().catch(async (error) => {
  console.error(error);
  await pool.end();
  process.exit(1);
});
