import type { PublicLocale } from "@/lib/i18n/config";
import { Venue } from "@/lib/types";
import { getDefaultVenueCategoryName } from "@/lib/data/venue-categories";

/* ═══════════════════════════════════════════
   VENUES — mock data, API-ready shape
   ═══════════════════════════════════════════ */

type RawVenue = Omit<Venue, "slug">;

function slugifyVenueName(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[ʻ‘’`']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

const RAW_VENUES: RawVenue[] = [
  {
    id: 1,
    name: "Grand Ballroom",
    studio: "Royal Events Center",
    address: "ул. Навои 28, Ташкент",
    area: 320,
    height: 6,
    price: 2500000,
    rating: 4.9,
    reviews: 47,
    tags: ["top", "online"],
    online: true,
    promoted: true,
    lat: 41.311,
    lng: 69.279,
    metro: 350,
    gradient: "linear-gradient(135deg, #062D60 0%, #0A4A8F 50%, #1565C0 100%)",
    type: "ballroom",
    capacity: 250,
    description:
      "Роскошный бальный зал с хрустальными люстрами и мраморными полами. Идеально подходит для свадеб, корпоративных мероприятий и гала-вечеров. Панорамные окна с видом на город.",
    events: ["To'y", "Korporativ", "Yubiley"],
    styles: ["Klassik", "Premium"],
    amenities: ["Wi-Fi", "Парковка", "Кухня", "Звук и свет", "Кондиционер", "Гардероб", "Сцена", "Проектор"],
    images: 6,
    imageUrl: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&h=500&fit=crop",
    galleryUrls: [
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1200&h=800&fit=crop",
      "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&h=400&fit=crop",
    ],
    reviewsList: [
      { name: "Мадина К.", rating: 5, text: "Провели свадьбу на 200 гостей. Всё было идеально!", date: "2 нед. назад" },
      { name: "Алишер Р.", rating: 5, text: "Отличный зал для корпоратива. Рекомендую!", date: "1 мес. назад" },
      { name: "Нилуфар С.", rating: 4, text: "Красивый зал, но парковка маловата.", date: "2 мес. назад" },
    ],
  },
  {
    id: 2,
    name: "Ivory Hall",
    studio: "Pearl Palace",
    address: "ул. Амира Темура 45, Ташкент",
    area: 180,
    height: 4,
    price: 1800000,
    rating: 4.8,
    reviews: 32,
    tags: ["top"],
    online: false,
    lat: 41.299,
    lng: 69.24,
    metro: 500,
    gradient: "linear-gradient(135deg, #1A1A2E 0%, #16213E 50%, #0F3460 100%)",
    type: "hall",
    capacity: 120,
    description:
      "Элегантный зал в классическом стиле. Высокие потолки, антикварная мебель и тёплое освещение создают атмосферу утончённости.",
    events: ["To'y", "Oilaviy bayram", "Yubiley"],
    styles: ["Klassik", "Premium"],
    amenities: ["Wi-Fi", "Парковка", "Кондиционер", "Гардероб", "Проектор"],
    images: 4,
    imageUrl: "https://images.unsplash.com/photo-1549488344-cbb6c34cf08b?w=800&h=500&fit=crop",
    galleryUrls: [
      "https://images.unsplash.com/photo-1549488344-cbb6c34cf08b?w=1200&h=800&fit=crop",
      "https://images.unsplash.com/photo-1478146059778-acee1f772e11?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1522413452208-996ff3f3e740?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1544928147-79a2dbc1f389?w=600&h=400&fit=crop",
    ],
    reviewsList: [
      { name: "Дильноза М.", rating: 5, text: "Атмосфера просто волшебная. Гости были в восторге.", date: "3 нед. назад" },
      { name: "Бахтиёр А.", rating: 4, text: "Хороший зал, но нет своей кухни.", date: "1 мес. назад" },
    ],
  },
  {
    id: 3,
    name: "Crystal Terrace",
    studio: "Starlight Venues",
    address: "ул. Шота Руставели 12, Ташкент",
    area: 250,
    height: 5,
    price: 3200000,
    rating: 4.7,
    reviews: 28,
    tags: ["online"],
    online: true,
    lat: 41.325,
    lng: 69.288,
    metro: 200,
    gradient: "linear-gradient(135deg, #2C3E50 0%, #3498DB 100%)",
    type: "terrace",
    capacity: 180,
    description:
      "Открытая терраса с видом на горы. Стеклянная крыша позволяет проводить мероприятия в любую погоду. Современный дизайн.",
    events: ["To'y", "Korporativ", "Fotosessiya"],
    styles: ["Modern", "Premium"],
    amenities: ["Wi-Fi", "Парковка", "Кухня", "Звук и свет", "Кондиционер", "Терраса"],
    images: 8,
    imageUrl: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800&h=500&fit=crop",
    galleryUrls: [
      "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1200&h=800&fit=crop",
      "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1510076857177-7470076d4098?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&h=400&fit=crop",
    ],
    reviewsList: [
      { name: "Камола И.", rating: 5, text: "Вид с террасы — это что-то невероятное!", date: "1 нед. назад" },
      { name: "Фаррух Т.", rating: 4, text: "Очень красиво, но дорого.", date: "3 нед. назад" },
    ],
  },
  {
    id: 4,
    name: "Garden Pavilion",
    studio: "Green Oasis",
    address: "ул. Бабура 67, Ташкент",
    area: 400,
    height: 8,
    price: 4000000,
    rating: 4.9,
    reviews: 61,
    tags: ["top", "online"],
    online: true,
    promoted: true,
    lat: 41.29,
    lng: 69.26,
    metro: 600,
    gradient: "linear-gradient(135deg, #0B3D2E 0%, #1B6B4A 50%, #27AE60 100%)",
    type: "garden",
    capacity: 350,
    description:
      "Просторный павильон в живописном саду. Фонтаны, зелёные аллеи и цветущие клумбы. Идеален для летних свадеб.",
    events: ["To'y", "Oilaviy bayram", "Fotosessiya"],
    styles: ["Garden", "Premium"],
    amenities: ["Парковка", "Кухня", "Звук и свет", "Сад", "Фонтан", "Беседки", "Детская площадка"],
    images: 12,
    imageUrl: "https://images.unsplash.com/photo-1510076857177-7470076d4098?w=800&h=500&fit=crop",
    galleryUrls: [
      "https://images.unsplash.com/photo-1510076857177-7470076d4098?w=1200&h=800&fit=crop",
      "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1470753937643-360eb5a0b06c?w=600&h=400&fit=crop",
    ],
    reviewsList: [
      { name: "Шахноза Б.", rating: 5, text: "Лучшее место для летней свадьбы в Ташкенте!", date: "5 дней назад" },
      { name: "Ойбек Н.", rating: 5, text: "Сад просто сказочный. Фотографии получились шикарные.", date: "2 нед. назад" },
      { name: "Гулнора Х.", rating: 5, text: "Детская площадка — огромный плюс для семейных праздников.", date: "1 мес. назад" },
    ],
  },
  {
    id: 5,
    name: "Loft Studio",
    studio: "Urban Space",
    address: "ул. Мустакиллик 33, Ташкент",
    area: 120,
    height: 3.5,
    price: 800000,
    rating: 4.5,
    reviews: 19,
    tags: [],
    online: false,
    lat: 41.318,
    lng: 69.252,
    metro: 150,
    gradient: "linear-gradient(135deg, #2C2C2C 0%, #555 50%, #888 100%)",
    type: "loft",
    capacity: 60,
    description:
      "Стильный лофт с кирпичными стенами и индустриальным декором. Подходит для фотосессий, дней рождений и небольших вечеринок.",
    events: ["Tug'ilgan kun", "Fotosessiya", "Workshop"],
    styles: ["Loft", "Industrial"],
    amenities: ["Wi-Fi", "Кондиционер", "Звук и свет", "Кухня мини"],
    images: 5,
    imageUrl: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&h=500&fit=crop",
    galleryUrls: [
      "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&h=800&fit=crop",
      "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1462826303086-329426d1aef5?w=600&h=400&fit=crop",
    ],
    reviewsList: [
      { name: "Тимур В.", rating: 5, text: "Крутой лофт для фотосессий!", date: "1 мес. назад" },
      { name: "Лола С.", rating: 4, text: "Маленький, но уютный. Для 30 человек — идеально.", date: "2 мес. назад" },
    ],
  },
  {
    id: 6,
    name: "Silk Road Lounge",
    studio: "Heritage Hall",
    address: "ул. Чиланзар 8, Ташкент",
    area: 200,
    height: 4.5,
    price: 2200000,
    rating: 4.6,
    reviews: 35,
    tags: ["top"],
    online: true,
    lat: 41.285,
    lng: 69.22,
    metro: 800,
    gradient: "linear-gradient(135deg, #6B3A2A 0%, #C9A96E 100%)",
    type: "lounge",
    capacity: 150,
    description:
      "Восточный стиль с элементами Великого Шёлкового Пути. Ручная вышивка, резное дерево и мягкое освещение.",
    events: ["To'y", "Korporativ", "Oilaviy bayram"],
    styles: ["Sharqona", "Premium"],
    amenities: ["Wi-Fi", "Парковка", "Кухня", "Кондиционер", "Гардероб", "VIP-зона"],
    images: 7,
    imageUrl: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&h=500&fit=crop",
    galleryUrls: [
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&h=800&fit=crop",
      "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1544928147-79a2dbc1f389?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&h=400&fit=crop",
    ],
    reviewsList: [
      { name: "Азиза Р.", rating: 5, text: "Интерьер — произведение искусства!", date: "2 нед. назад" },
      { name: "Жасур М.", rating: 4, text: "Отличная кухня и обслуживание.", date: "1 мес. назад" },
    ],
  },
  {
    id: 7,
    name: "Минимал Зал",
    studio: "White Box Studio",
    address: "ул. Юнусабад 15, Ташкент",
    area: 90,
    height: 3,
    price: 600000,
    rating: 4.4,
    reviews: 12,
    tags: ["online"],
    online: true,
    lat: 41.34,
    lng: 69.285,
    metro: 300,
    gradient: "linear-gradient(135deg, #E0E0E0 0%, #9E9E9E 100%)",
    type: "minimal",
    capacity: 40,
    description:
      "Минималистичное белое пространство. Чистые линии, естественный свет. Отлично для камерных мероприятий и презентаций.",
    events: ["Konferensiya", "Workshop", "Prezentatsiya"],
    styles: ["Minimal", "Light"],
    amenities: ["Wi-Fi", "Кондиционер", "Проектор", "Флипчарт"],
    images: 3,
    imageUrl: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800&h=500&fit=crop",
    galleryUrls: [
      "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=1200&h=800&fit=crop",
      "https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=600&h=400&fit=crop",
    ],
    reviewsList: [
      { name: "Санжар К.", rating: 4, text: "Чисто, аккуратно, всё для работы есть.", date: "3 нед. назад" },
    ],
  },
  {
    id: 8,
    name: "Royal Banquet",
    studio: "Samarkand Palace",
    address: "ул. Мирзо Улугбека 99, Ташкент",
    area: 500,
    height: 7,
    price: 5500000,
    rating: 5.0,
    reviews: 73,
    tags: ["top", "online"],
    online: true,
    lat: 41.335,
    lng: 69.27,
    metro: 450,
    gradient: "linear-gradient(135deg, #062D60 0%, #1A237E 50%, #4A148C 100%)",
    type: "banquet",
    capacity: 450,
    description:
      "Величественный банкетный зал в стиле дворцов Самарканда. Золотая лепнина, мозаика и купольный потолок. Лучший выбор для больших торжеств.",
    events: ["To'y", "Korporativ", "Yubiley"],
    styles: ["Luxury", "Klassik"],
    amenities: [
      "Wi-Fi", "Парковка", "Кухня", "Звук и свет", "Кондиционер",
      "Гардероб", "Сцена", "Проектор", "VIP-зона", "Комната невесты",
    ],
    images: 15,
    imageUrl: "https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=800&h=500&fit=crop",
    galleryUrls: [
      "https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=1200&h=800&fit=crop",
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1549488344-cbb6c34cf08b?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&h=400&fit=crop",
    ],
    reviewsList: [
      { name: "Малика Д.", rating: 5, text: "Свадьба мечты! Зал просто дворец!", date: "3 дня назад" },
      { name: "Ислом Б.", rating: 5, text: "Лучший зал в Ташкенте, без вопросов.", date: "1 нед. назад" },
      { name: "Феруза А.", rating: 5, text: "Обслуживание на высшем уровне.", date: "2 нед. назад" },
      { name: "Хусан О.", rating: 5, text: "Провели юбилей отца. Всё было великолепно!", date: "1 мес. назад" },
    ],
  },
];

export const VENUES: Venue[] = RAW_VENUES.map((venue) => ({
  ...venue,
  slug: slugifyVenueName(venue.name) || `joy-${venue.id}`,
  typeLabel: venue.typeLabel ?? getDefaultVenueCategoryName(venue.type),
}));

/* ═══════════════════════════════════════════
   FILTER CONFIG
   ═══════════════════════════════════════════ */

export const EVENT_OPTIONS = [
  "To'y",
  "Korporativ",
  "Tug'ilgan kun",
  "Konferensiya",
  "Fotosessiya",
  "Workshop",
  "Yubiley",
  "Oilaviy bayram",
  "Prezentatsiya",
];

export const CAPACITY_FILTER_OPTIONS = [
  "50 gacha",
  "50–100",
  "100–200",
  "200–500",
  "500+",
];

export const STYLE_OPTIONS = [
  "Klassik",
  "Premium",
  "Modern",
  "Garden",
  "Loft",
  "Industrial",
  "Sharqona",
  "Minimal",
  "Light",
  "Luxury",
];

const EVENT_OPTION_LABELS: Record<string, Record<PublicLocale, string>> = {
  "To'y": { uz: "To'y", ru: "Свадьба" },
  Korporativ: { uz: "Korporativ", ru: "Корпоратив" },
  "Tug'ilgan kun": { uz: "Tug'ilgan kun", ru: "День рождения" },
  Konferensiya: { uz: "Konferensiya", ru: "Конференция" },
  Fotosessiya: { uz: "Fotosessiya", ru: "Фотосессия" },
  Workshop: { uz: "Workshop", ru: "Воркшоп" },
  Yubiley: { uz: "Yubiley", ru: "Юбилей" },
  "Oilaviy bayram": { uz: "Oilaviy bayram", ru: "Семейный праздник" },
  Prezentatsiya: { uz: "Prezentatsiya", ru: "Презентация" },
};

const STYLE_OPTION_LABELS: Record<string, Record<PublicLocale, string>> = {
  Klassik: { uz: "Klassik", ru: "Классика" },
  Premium: { uz: "Premium", ru: "Премиум" },
  Modern: { uz: "Modern", ru: "Современный" },
  Garden: { uz: "Garden", ru: "Садовый" },
  Loft: { uz: "Loft", ru: "Лофт" },
  Industrial: { uz: "Industrial", ru: "Индастриал" },
  Sharqona: { uz: "Sharqona", ru: "Восточный" },
  Minimal: { uz: "Minimal", ru: "Минимализм" },
  Light: { uz: "Light", ru: "Светлый" },
  Luxury: { uz: "Luxury", ru: "Люкс" },
};

const CAPACITY_OPTION_LABELS: Record<string, Record<PublicLocale, string>> = {
  "50 gacha": { uz: "50 gacha", ru: "До 50" },
  "50–100": { uz: "50–100", ru: "50–100" },
  "100–200": { uz: "100–200", ru: "100–200" },
  "200–500": { uz: "200–500", ru: "200–500" },
  "500+": { uz: "500+", ru: "500+" },
};

/* ═══════════════════════════════════════════
   AMENITY ICONS (SVG paths)
   ═══════════════════════════════════════════ */

export const AMENITY_ICONS: Record<string, string> = {
  "Wi-Fi": "M5 12.55a11 11 0 0114 0M8.53 16.11a6 6 0 016.95 0M12 20h.01",
  "Avtoturargoh": "M5 18v-7l7-5 7 5v7M9 18v-4h6v4",
  "Парковка": "M5 18v-7l7-5 7 5v7M9 18v-4h6v4",
  "Daftar": "M8 3h8l4 4v14H8V3zm8 0v4h4M10 12h8M10 16h8M10 8h3",
  "Блокнот": "M8 3h8l4 4v14H8V3zm8 0v4h4M10 12h8M10 16h8M10 8h3",
  "Kompyuter": "M4 5h16v10H4V5zm4 14h8m-6-4h4v4h-4v-4z",
  "Компьютер": "M4 5h16v10H4V5zm4 14h8m-6-4h4v4h-4v-4z",
  "Mikrofon": "M12 3a3 3 0 013 3v5a3 3 0 11-6 0V6a3 3 0 013-3zm-5 8a5 5 0 0010 0M12 16v5M8 21h8",
  "Микрофон": "M12 3a3 3 0 013 3v5a3 3 0 11-6 0V6a3 3 0 013-3zm-5 8a5 5 0 0010 0M12 16v5M8 21h8",
  "Ruchka": "M3 21l3-1 11-11-2-2L4 18l-1 3zm10-14l2 2",
  "Ручка": "M3 21l3-1 11-11-2-2L4 18l-1 3zm10-14l2 2",
  "Suv": "M12 2s5 5.5 5 9a5 5 0 11-10 0c0-3.5 5-9 5-9zm-2 10a2 2 0 004 0",
  "Вода": "M12 2s5 5.5 5 9a5 5 0 11-10 0c0-3.5 5-9 5-9zm-2 10a2 2 0 004 0",
  "Kolonka": "M5 9v6h4l5 4V5l-5 4H5zm11-2a4 4 0 010 8m2-10a7 7 0 010 12",
  "Колонка": "M5 9v6h4l5 4V5l-5 4H5zm11-2a4 4 0 010 8m2-10a7 7 0 010 12",
  "Кухня": "M3 11h18M5 11V7a2 2 0 012-2h10a2 2 0 012 2v4M7 11v8h10v-8",
  "Звук и свет": "M12 3v1m0 16v1m-8-9H3m18 0h-1m-2.6-6.4l-.7.7M7.3 16.7l-.7.7m12.8 0l-.7-.7M7.3 7.3l-.7-.7",
  "Кондиционер": "M8 16l-4 4m0-4l4 4m8-4l4 4m0-4l-4 4M3 8h18M3 12h18",
  "Гардероб": "M12 2L2 7h20L12 2zM4 7v13h16V7",
  "Сцена": "M2 20h20M4 20V10l8-6 8 6v10",
  "Проектор": "M3 7h18v10H3V7zm6 10v3m6-3v3",
  "Qalam": "M3 21l3-1 11-11-2-2L4 18l-1 3zm10-14l2 2",
  "VIP-зона": "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  "Терраса": "M3 21h18M5 21V9l7-6 7 6v12M9 21v-6h6v6",
  "Сад": "M12 22V12M8 16c-4 0-6-2-6-6s4-8 10-8 10 4 10 8-2 6-6 6",
  "Фонтан": "M12 22v-6m0 0c-3 0-5-2-5-4 0-3 5-6 5-6s5 3 5 6c0 2-2 4-5 4z",
  "Беседки": "M3 21h18M5 21V11l7-5 7 5v10",
  "Детская площадка": "M12 3v9m-4 0l4 4 4-4M5 21h14",
  "Кухня мини": "M3 11h18M7 11v8h10v-8",
  "Флипчарт": "M4 4h16v14H4V4zm4 14v4m8-4v4",
  "Комната невесты": "M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z",
};

export const DEFAULT_AMENITY_ICON =
  "M12 2L2 7h20L12 2zM4 7v13h16V7";

export const AMENITY_ICON_OPTIONS = Object.entries(AMENITY_ICONS).map(
  ([label, path]) => ({
    label,
    path,
  })
);

/* ═══════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════ */

export function formatPrice(price: number): string {
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export function getVenueById(id: number): Venue | undefined {
  return VENUES.find((v) => v.id === id);
}

export function getVenues(): Venue[] {
  return VENUES;
}

export function getVenueOptionLabel(
  kind: "event" | "style" | "capacity",
  value: string,
  locale: PublicLocale
) {
  const source =
    kind === "event"
      ? EVENT_OPTION_LABELS
      : kind === "style"
        ? STYLE_OPTION_LABELS
        : CAPACITY_OPTION_LABELS;

  return source[value]?.[locale] ?? value;
}
