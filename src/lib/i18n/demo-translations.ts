import type { Venue } from "@/lib/types";
import { makeLocaleText, localizeText, type LocaleText } from "@/lib/i18n/localize";
import type { PublicLocale } from "@/lib/i18n/config";

export const CATEGORY_RU_BY_SLUG: Record<string, string> = {
  ballroom: "Бальный зал",
  hall: "Зал",
  terrace: "Терраса",
  garden: "Сад",
  loft: "Лофт",
  lounge: "Лаунж",
  minimal: "Минимал",
  banquet: "Банкетный зал",
};

export const AMENITY_UZ_BY_NAME: Record<string, string> = {
  "Wi-Fi": "Wi-Fi",
  "Парковка": "Avtoturargoh",
  "Кухня": "Oshxona",
  "Звук и свет": "Ovoz va yorug‘lik",
  "Кондиционер": "Konditsioner",
  "Гардероб": "Garderob",
  "Сцена": "Sahna",
  "Проектор": "Proyektor",
  "VIP-зона": "VIP zona",
  "Терраса": "Terrasa",
  "Сад": "Bog‘",
  "Фонтан": "Favvora",
  "Беседки": "Ayvonlar",
  "Детская площадка": "Bolalar maydonchasi",
  "Кухня мини": "Mini oshxona",
  "Флипчарт": "Flipchart",
  "Комната невесты": "Kelin xonasi",
};

export const VENUE_I18N_BY_ID: Record<
  number,
  {
    name?: LocaleText;
    studio?: LocaleText;
    address?: LocaleText;
    description?: LocaleText;
  }
> = {
  1: {
    description: makeLocaleText(
      "Hashamatli bal zali, kristall qandillar va marmar pollar bilan. To‘y, korporativ tadbirlar va gala-kechalar uchun juda mos. Shaharga qaragan panoramali derazalar bor.",
      "Роскошный бальный зал с хрустальными люстрами и мраморными полами. Идеально подходит для свадеб, корпоративных мероприятий и гала-вечеров. Панорамные окна с видом на город."
    ),
  },
  2: {
    description: makeLocaleText(
      "Klassik uslubdagi nafis zal. Baland shiftlar, antik mebel va iliq yoritish nafis muhit yaratadi.",
      "Элегантный зал в классическом стиле. Высокие потолки, антикварная мебель и тёплое освещение создают атмосферу утончённости."
    ),
  },
  3: {
    description: makeLocaleText(
      "Tog‘larga qaragan ochiq terrasa. Shisha tom tadbirlarni har qanday ob-havoda o‘tkazish imkonini beradi. Zamonaviy dizayn.",
      "Открытая терраса с видом на горы. Стеклянная крыша позволяет проводить мероприятия в любую погоду. Современный дизайн."
    ),
  },
  4: {
    description: makeLocaleText(
      "Manzarali bog‘dagi keng pavilion. Favvoralar, yashil xiyobonlar va gullagan gulzorlar bilan yozgi to‘ylar uchun ideal tanlov.",
      "Просторный павильон в живописном саду. Фонтаны, зелёные аллеи и цветущие клумбы. Идеален для летних свадеб."
    ),
  },
  5: {
    name: makeLocaleText("Loft Studio", "Loft Studio"),
    description: makeLocaleText(
      "G‘isht devorli va industrial dekorli zamonaviy loft. Fotosessiya, tug‘ilgan kun va kichik kechalar uchun mos.",
      "Стильный лофт с кирпичными стенами и индустриальным декором. Подходит для фотосессий, дней рождений и небольших вечеринок."
    ),
  },
  6: {
    description: makeLocaleText(
      "Buyuk Ipak yo‘li ruhidagi sharqona uslub. Qo‘lda tikilgan bezaklar, o‘ymakor yog‘och va yumshoq yorug‘lik bilan alohida atmosfera yaratadi.",
      "Восточный стиль с элементами Великого Шёлкового Пути. Ручная вышивка, резное дерево и мягкое освещение."
    ),
  },
  7: {
    name: makeLocaleText("Minimal Zal", "Минимал Зал"),
    studio: makeLocaleText("White Box Studio", "White Box Studio"),
    description: makeLocaleText(
      "Minimalistik oq makon. Toza chiziqlar va tabiiy yorug‘lik bilan kamerali tadbirlar hamda prezentatsiyalar uchun juda qulay.",
      "Минималистичное белое пространство. Чистые линии, естественный свет. Отлично для камерных мероприятий и презентаций."
    ),
  },
  8: {
    description: makeLocaleText(
      "Katta banketlar uchun zamonaviy zal. Keng ochiq reja va texnik jihozlar bilan to‘y hamda korporativlar uchun qulay.",
      "Современный банкетный зал для крупных мероприятий. Просторная планировка и техническое оснащение под свадьбы и корпоративы."
    ),
  },
};

export function getCategoryLocaleText(slug: string, uzName: string) {
  return makeLocaleText(uzName, CATEGORY_RU_BY_SLUG[slug] ?? uzName);
}

export function getAmenityLocaleText(name: string) {
  return makeLocaleText(AMENITY_UZ_BY_NAME[name] ?? name, name);
}

export function getVenueLocaleField(
  venueId: number,
  key: "name" | "studio" | "address" | "description",
  fallback: string
) {
  return VENUE_I18N_BY_ID[venueId]?.[key] ?? makeLocaleText(fallback);
}

export function localizeDemoVenue(venue: Venue, locale: PublicLocale): Venue {
  const translation = VENUE_I18N_BY_ID[venue.id];

  return {
    ...venue,
    name: localizeText(locale, translation?.name, venue.name),
    studio: localizeText(locale, translation?.studio, venue.studio),
    address: localizeText(locale, translation?.address, venue.address),
    description: localizeText(locale, translation?.description, venue.description),
    typeLabel:
      venue.typeLabel && venue.type
        ? localizeText(locale, getCategoryLocaleText(venue.type, venue.typeLabel), venue.typeLabel)
        : venue.typeLabel,
    category: venue.category
      ? {
          ...venue.category,
          name: localizeText(
            locale,
            getCategoryLocaleText(venue.category.slug, venue.category.name),
            venue.category.name
          ),
        }
      : venue.category,
    amenities: venue.amenities.map((amenity) =>
      localizeText(locale, getAmenityLocaleText(amenity), amenity)
    ),
    amenityDetails: venue.amenityDetails?.map((amenity) => ({
      ...amenity,
      name: localizeText(locale, getAmenityLocaleText(amenity.name), amenity.name),
    })),
  };
}
