"use client";

import { useRef, useEffect, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Star,
  Check,
  Phone,
  MessageCircle,
  Play,
} from "lucide-react";
import { usePublicLocale } from "@/components/i18n/LocaleProvider";

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0, rootMargin: "0px 0px 400px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(20px)",
        transition: `opacity 0.5s cubic-bezier(0.16,1,0.3,1) ${delay}ms, transform 0.5s cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

const GALLERY = [
  "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=600&h=400&fit=crop&q=80",
  "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&h=400&fit=crop&q=80",
  "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=400&fit=crop&q=80",
  "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600&h=400&fit=crop&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=400&fit=crop&q=80",
  "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=600&h=400&fit=crop&q=80",
];

const CONTENT = {
  uz: {
    heroBadge: "Tadbir boshqaruvi",
    heroTitleTop: "Yodda qoladigan",
    heroTitleBottom: "tadbirlarni yaratamiz",
    heroText:
      "Toshkentdagi tadbirlarni to‘liq tashkil qilish xizmati: birinchi g‘oyadan tortib so‘nggi raqsgacha.",
    heroPrimary: "Tariflarni ko‘rish",
    heroSecondary: "Bepul konsultatsiya",
    stats: [
      { value: "200+", label: "O‘tkazilgan tadbirlar" },
      { value: "50+", label: "Ishonchli hamkorlar" },
      { value: "4.9", label: "O‘rtacha reyting" },
      { value: "3", label: "Bozordagi yil" },
    ],
    servicesBadge: "Xizmatlarimiz",
    servicesTitleTop: "Mukammal tadbir uchun",
    servicesTitleBottom: "kerak bo‘ladigan hamma narsa",
    services: [
      {
        title: "Rejalashtirish",
        text: "Birinchi g‘oyadan aniq reja, byudjet, tayming va jamoa tanlovigacha.",
        image:
          "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=600&fit=crop&q=80",
        tags: ["Konsept", "Tayming", "Byudjet"],
      },
      {
        title: "Dekor va dizayn",
        text: "Floristika, yorug‘lik, tekstil va art-obyektlar bilan esda qoladigan makon yaratamiz.",
        image:
          "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800&h=600&fit=crop&q=80",
        tags: ["Floristika", "Yorug‘lik", "Tekstil"],
      },
      {
        title: "Katering",
        text: "Shef-pazandalar menyusi: banket, furshat va desertlar. Halol va yevropa taomlari.",
        image:
          "https://images.unsplash.com/photo-1555244162-803834f70033?w=800&h=600&fit=crop&q=80",
        tags: ["Banket", "Furshat", "Qandolat"],
      },
      {
        title: "Foto va video",
        text: "Dron tasvirga olish, same-day montaj va 2 hafta ichida tayyor cinematic video.",
        image:
          "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&h=600&fit=crop&q=80",
        tags: ["Foto", "Video", "Dron"],
      },
      {
        title: "Shou dastur",
        text: "Boshlovchi, DJ, jonli musiqa, raqs va mehmonlar uchun interaktiv bloklar.",
        image:
          "https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?w=800&h=600&fit=crop&q=80",
        tags: ["DJ", "Musiqa", "Boshlovchi"],
      },
      {
        title: "Koordinatsiya",
        text: "Tadbir kuni butun jarayonni biz boshqaramiz, siz esa faqat zavqlanasiz.",
        image:
          "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&h=600&fit=crop&q=80",
        tags: ["Tadbir kuni", "Nazorat", "Tayming"],
      },
    ],
    details: "Batafsil",
    processBadge: "Jarayon",
    processTitleTop: "Ideal tadbiringizga",
    processTitleBottom: "4 qadam",
    processText:
      "Birinchi qo‘ng‘iroqdan tortib yakuniy olqishlargacha shaffof jarayon. Stress emas, natija.",
    process: [
      {
        step: "01",
        title: "Tanishuv",
        text: "Bepul uchrashuvda orzuingiz, byudjetingiz va tadbir formatini muhokama qilamiz.",
        image:
          "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=600&h=400&fit=crop&q=80",
      },
      {
        step: "02",
        title: "Konsept",
        text: "Moodboard tayyorlaymiz, joy tanlaymiz va pudratchilar jamoasini yig‘amiz.",
        image:
          "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=600&h=400&fit=crop&q=80",
      },
      {
        step: "03",
        title: "Tayyorgarlik",
        text: "Menyu, dekor, musiqa va barcha detallarni bron qilib, kelishib chiqamiz.",
        image:
          "https://images.unsplash.com/photo-1478146059778-26028b07395a?w=600&h=400&fit=crop&q=80",
      },
      {
        step: "04",
        title: "Sizning kuningiz",
        text: "Tadbir joyidagi butun jarayonni muvofiqlashtiramiz. Siz e’tibor markazidasiz.",
        image:
          "https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=400&fit=crop&q=80",
      },
    ],
    portfolioBadge: "Portfolio",
    portfolioTitle: "Ishlarimiz",
    packagesBadge: "Tariflar",
    packagesTitle: "O‘zingizga mos formatni tanlang",
    packagesText:
      "Yakuniy narx tadbiringiz hajmi va talabiga qarab alohida hisoblanadi.",
    popular: "Ommabop",
    packages: [
      {
        name: "Koordinatsiya",
        price: "3 000 000 dan",
        unit: "so‘m",
        description: "Tadbir kuni koordinatori",
        features: [
          "8 soatlik koordinator",
          "Pudratchilar nazorati",
          "Tayming va logistika",
          "Fors-major yechimlari",
        ],
        highlighted: false,
      },
      {
        name: "To‘liq sikl",
        price: "15 000 000 dan",
        unit: "so‘m",
        description: "G‘oyadan yakungacha turnkey",
        features: [
          "Koordinatsiya paketidagi hamma narsa",
          "Konsept va moodboard",
          "Joy tanlovi",
          "Dekor va floristika",
          "Katering",
          "Foto va video",
          "Shou dastur",
        ],
        highlighted: true,
      },
      {
        name: "Premium",
        price: "so‘rov bo‘yicha",
        unit: "",
        description: "Katta miqyosdagi tadbirlar uchun",
        features: [
          "To‘liq sikldagi hamma narsa",
          "24/7 menejer",
          "Eksklyuziv artistlar",
          "VIP logistika",
          "7 kunlik montaj",
        ],
        highlighted: false,
      },
    ],
    leaveRequest: "So‘rov qoldirish",
    testimonialsBadge: "Sharhlar",
    testimonialsTitle: "Mijozlarimiz hikoyalari",
    testimonials: [
      {
        name: "Kamila va Damir",
        event: "To‘y · 180 mehmon",
        text: "getspace jamoasi to‘yimizni shunday tashkil qildiki, mehmonlardan hanuzgacha iliq gaplar eshitamiz. Har bir detal o‘ylangan edi.",
        avatar:
          "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&q=80",
        rating: 5,
      },
      {
        name: "IT Park Tashkent",
        event: "Korporativ · 300 mehmon",
        text: "Yillik korporativimiz juda yuqori darajada o‘tdi. Tayming aniq, dastur kuchli, katering ham zo‘r.",
        avatar:
          "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&h=100&fit=crop&q=80",
        rating: 5,
      },
      {
        name: "Alisa Raimova",
        event: "Tug‘ilgan kun · 60 mehmon",
        text: "Dekor aynan orzu qilganimdek chiqdi. Sehrli kecha uchun rahmat.",
        avatar:
          "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&q=80",
        rating: 5,
      },
    ],
    ctaTitleTop: "Unutilmas",
    ctaTitleBottom: "tadbir yaratishga tayyormisiz?",
    ctaText:
      "G‘oyangizni ayting, biz eng mos yechimni taklif qilamiz. Birinchi konsultatsiya bepul.",
    telegram: "Telegram",
    galleryAlt: "Tadbir rasmi",
  },
  ru: {
    heroBadge: "Event Management",
    heroTitleTop: "Создаём события,",
    heroTitleBottom: "которые помнят",
    heroText:
      "Полный цикл организации мероприятий в Ташкенте — от первой идеи до последнего танца.",
    heroPrimary: "Смотреть тарифы",
    heroSecondary: "Бесплатная консультация",
    stats: [
      { value: "200+", label: "Проведённых мероприятий" },
      { value: "50+", label: "Проверенных подрядчиков" },
      { value: "4.9", label: "Средний рейтинг" },
      { value: "3", label: "Года на рынке" },
    ],
    servicesBadge: "Наши услуги",
    servicesTitleTop: "Всё для",
    servicesTitleBottom: "идеального мероприятия",
    services: [
      {
        title: "Планирование",
        text: "От первой идеи до детального плана: концепция, тайминг, бюджет и команда.",
        image:
          "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=600&fit=crop&q=80",
        tags: ["Концепция", "Тайминг", "Бюджет"],
      },
      {
        title: "Декор и дизайн",
        text: "Флористика, свет, текстиль и арт-объекты — создаём пространство, которое запомнится.",
        image:
          "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800&h=600&fit=crop&q=80",
        tags: ["Флористика", "Свет", "Текстиль"],
      },
      {
        title: "Кейтеринг",
        text: "Авторское меню от шефов: банкет, фуршет и десерты. Халяль и европейская кухня.",
        image:
          "https://images.unsplash.com/photo-1555244162-803834f70033?w=800&h=600&fit=crop&q=80",
        tags: ["Банкет", "Фуршет", "Кондитерская"],
      },
      {
        title: "Фото и видео",
        text: "Съёмка с дроном, same-day монтаж и cinematic-фильм о вашем событии за 2 недели.",
        image:
          "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&h=600&fit=crop&q=80",
        tags: ["Фото", "Видео", "Дрон"],
      },
      {
        title: "Шоу-программа",
        text: "Ведущий, DJ, живая музыка, танцевальные номера и интерактив для гостей.",
        image:
          "https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?w=800&h=600&fit=crop&q=80",
        tags: ["DJ", "Музыка", "Ведущий"],
      },
      {
        title: "Координация",
        text: "Наш координатор ведёт весь день мероприятия, пока вы просто наслаждаетесь.",
        image:
          "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&h=600&fit=crop&q=80",
        tags: ["День события", "Контроль", "Тайминг"],
      },
    ],
    details: "Подробнее",
    processBadge: "Процесс",
    processTitleTop: "4 шага",
    processTitleBottom: "к вашему идеальному событию",
    processText:
      "Прозрачный путь от первого звонка до финальных аплодисментов. Без стресса — это наша работа.",
    process: [
      {
        step: "01",
        title: "Знакомство",
        text: "На бесплатной встрече обсуждаем ваши мечты, бюджет и формат мероприятия.",
        image:
          "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=600&h=400&fit=crop&q=80",
      },
      {
        step: "02",
        title: "Концепция",
        text: "Готовим мудборд, подбираем venue и собираем команду подрядчиков.",
        image:
          "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=600&h=400&fit=crop&q=80",
      },
      {
        step: "03",
        title: "Подготовка",
        text: "Бронируем всё, согласуем меню, декор, музыку и каждую мелочь.",
        image:
          "https://images.unsplash.com/photo-1478146059778-26028b07395a?w=600&h=400&fit=crop&q=80",
      },
      {
        step: "04",
        title: "Ваш день",
        text: "Координируем весь процесс на площадке. Вы остаётесь в центре внимания.",
        image:
          "https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=400&fit=crop&q=80",
      },
    ],
    portfolioBadge: "Портфолио",
    portfolioTitle: "Наши работы",
    packagesBadge: "Тарифы",
    packagesTitle: "Выберите свой формат",
    packagesText:
      "Итоговая стоимость рассчитывается индивидуально под формат и масштаб мероприятия.",
    popular: "Популярный",
    packages: [
      {
        name: "Координация",
        price: "от 3 000 000",
        unit: "сум",
        description: "Координатор в день мероприятия",
        features: [
          "Координатор на 8 часов",
          "Контроль подрядчиков",
          "Тайминг и логистика",
          "Решение форс-мажоров",
        ],
        highlighted: false,
      },
      {
        name: "Полный цикл",
        price: "от 15 000 000",
        unit: "сум",
        description: "Под ключ от идеи до финала",
        features: [
          "Всё из пакета «Координация»",
          "Концепция и мудборд",
          "Подбор venue",
          "Декор и флористика",
          "Кейтеринг",
          "Фото и видео",
          "Шоу-программа",
        ],
        highlighted: true,
      },
      {
        name: "Премиум",
        price: "по запросу",
        unit: "",
        description: "Для масштабных событий",
        features: [
          "Всё из пакета «Полный цикл»",
          "Менеджер 24/7",
          "Эксклюзивные артисты",
          "VIP-логистика",
          "Монтаж за 7 дней",
        ],
        highlighted: false,
      },
    ],
    leaveRequest: "Оставить заявку",
    testimonialsBadge: "Отзывы",
    testimonialsTitle: "Истории наших клиентов",
    testimonials: [
      {
        name: "Камила и Дамир",
        event: "Свадьба · 180 гостей",
        text: "Команда getspace организовала нашу свадьбу так, что мы до сих пор получаем комплименты от гостей. Каждая деталь была продумана.",
        avatar:
          "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&q=80",
        rating: 5,
      },
      {
        name: "IT Park Tashkent",
        event: "Корпоратив · 300 гостей",
        text: "Провели годовой корпоратив на высоком уровне. Чёткий тайминг, сильная программа и отличный кейтеринг.",
        avatar:
          "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&h=100&fit=crop&q=80",
        rating: 5,
      },
      {
        name: "Алиса Раимова",
        event: "День рождения · 60 гостей",
        text: "Декор получился именно таким, как я мечтала. Спасибо за волшебный вечер.",
        avatar:
          "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&q=80",
        rating: 5,
      },
    ],
    ctaTitleTop: "Готовы создать",
    ctaTitleBottom: "незабываемое событие?",
    ctaText:
      "Расскажите о вашей идее, и мы предложим лучшее решение. Первая консультация бесплатно.",
    telegram: "Telegram",
    galleryAlt: "Фото мероприятия",
  },
} as const;

export default function ServicesContent() {
  const locale = usePublicLocale();
  const copy = CONTENT[locale];

  return (
    <div className="bg-surface">
      <section className="relative h-[70vh] sm:h-[80vh] min-h-[500px] max-h-[800px] overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1600&h=900&fit=crop&q=85"
          alt="Luxury event venue"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-dark via-navy-dark/60 to-navy-dark/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-dark/50 to-transparent" />

        <div className="relative h-full max-w-container mx-auto px-4 md:px-7 flex flex-col justify-end pb-12 sm:pb-16">
          <Reveal>
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/10 mb-6 w-fit">
              <div className="w-2 h-2 rounded-full bg-gold animate-pulse" />
              <span className="text-label text-white/80 font-outfit uppercase tracking-[0.15em]">
                {copy.heroBadge}
              </span>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <h1 className="m-0 text-[clamp(2.25rem,7vw,4.5rem)] leading-[1.05] font-outfit font-bold text-white tracking-tight max-w-3xl">
              {copy.heroTitleTop}
              <br />
              <span className="text-gold">{copy.heroTitleBottom}</span>
            </h1>
          </Reveal>

          <Reveal delay={240}>
            <p className="m-0 mt-5 text-body sm:text-h4 font-jakarta text-white/50 max-w-xl leading-relaxed font-normal">
              {copy.heroText}
            </p>
          </Reveal>

          <Reveal delay={360}>
            <div className="flex flex-wrap items-center gap-3 mt-8">
              <a
                href="#packages"
                className="group inline-flex items-center gap-2.5 px-7 py-4 rounded-full bg-white text-navy text-body-sm font-bold font-outfit hover:bg-gold hover:text-white transition-all duration-300 shadow-[0_4px_24px_rgba(0,0,0,0.2)]"
              >
                {copy.heroPrimary}
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </a>
              <a
                href="tel:+998770609090"
                className="inline-flex items-center gap-2.5 px-6 py-4 rounded-full bg-white/10 backdrop-blur-sm border border-white/15 text-body-sm font-medium font-jakarta text-white/80 hover:bg-white/20 transition-all"
              >
                <Phone size={14} />
                {copy.heroSecondary}
              </a>
            </div>
          </Reveal>
        </div>

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 animate-bounce opacity-40">
          <div className="w-5 h-8 rounded-full border border-white/30 flex items-start justify-center p-1">
            <div className="w-1 h-2 rounded-full bg-white/60" />
          </div>
        </div>
      </section>

      <section className="bg-white border-b border-line">
        <div className="max-w-container mx-auto px-4 md:px-7 py-8 sm:py-10">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8">
            {copy.stats.map(({ value, label }, i) => (
              <Reveal key={label} delay={i * 60}>
                <div className="text-center sm:text-left">
                  <div className="text-price-lg sm:text-[2.25rem] font-outfit font-bold text-navy tabular-nums leading-none">
                    {value}
                  </div>
                  <div className="text-caption text-txt-placeholder font-jakarta mt-2">
                    {label}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-container mx-auto px-4 md:px-7 py-16 sm:py-28">
        <Reveal>
          <div className="max-w-2xl mb-12 sm:mb-20">
            <span className="text-label text-gold font-outfit uppercase tracking-[0.2em] mb-3 block">
              {copy.servicesBadge}
            </span>
            <h2 className="m-0 text-h1 sm:text-[2.75rem] font-outfit text-txt-primary tracking-tight leading-[1.1]">
              {copy.servicesTitleTop}
              <br className="hidden sm:block" /> {copy.servicesTitleBottom}
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {copy.services.map((service, i) => (
            <Reveal
              key={service.title}
              delay={i * 50}
              className={i === 0 ? "sm:col-span-2 lg:col-span-2" : ""}
            >
              <div
                className={`group relative overflow-hidden rounded-2xl-plus cursor-pointer bg-navy-dark ${
                  i === 0 ? "h-[320px] sm:h-[400px]" : "h-[280px] sm:h-[320px]"
                }`}
              >
                <Image
                  src={service.image}
                  alt={service.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/90 via-navy-dark/30 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {service.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-sm text-micro font-jakarta text-white/80 border border-white/10"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <h3 className="m-0 text-h2 sm:text-h1 font-outfit text-white tracking-tight">
                    {service.title}
                  </h3>
                  <p className="m-0 mt-1.5 text-body-sm font-jakarta text-white/50 leading-relaxed max-w-md">
                    {service.text}
                  </p>

                  <div className="mt-4 flex items-center gap-2 text-gold text-caption font-outfit font-semibold opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    {copy.details} <ArrowRight size={14} />
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-navy-dark overflow-hidden">
        <div className="max-w-container mx-auto px-4 md:px-7 py-16 sm:py-28">
          <Reveal>
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-14 sm:mb-20">
              <div>
                <span className="text-label text-gold/70 font-outfit uppercase tracking-[0.2em] mb-3 block">
                  {copy.processBadge}
                </span>
                <h2 className="m-0 text-h1 sm:text-[2.75rem] font-outfit text-white tracking-tight leading-[1.1]">
                  {copy.processTitleTop}
                  <br className="hidden sm:block" /> {copy.processTitleBottom}
                </h2>
              </div>
              <p className="m-0 text-body-sm font-jakarta text-white/30 max-w-sm leading-relaxed">
                {copy.processText}
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {copy.process.map((step, i) => (
              <Reveal key={step.step} delay={i * 80}>
                <div className="group">
                  <div className="relative h-[200px] sm:h-[220px] rounded-2xl overflow-hidden mb-5 bg-navy">
                    <Image
                      src={step.image}
                      alt={step.title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-navy-dark/20 group-hover:bg-navy-dark/10 transition-colors" />
                    <div className="absolute top-4 left-4 w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center">
                      <span className="text-label font-outfit font-bold text-white">
                        {step.step}
                      </span>
                    </div>
                    {i < 3 && (
                      <div className="hidden lg:block absolute top-1/2 -right-3 w-6 h-px bg-white/15 z-10" />
                    )}
                  </div>
                  <h3 className="m-0 text-h4 font-outfit text-white mb-1.5">
                    {step.title}
                  </h3>
                  <p className="m-0 text-caption font-jakarta text-white/35 leading-relaxed">
                    {step.text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24 overflow-hidden">
        <Reveal>
          <div className="max-w-container mx-auto px-4 md:px-7 mb-10">
            <span className="text-label text-gold font-outfit uppercase tracking-[0.2em] mb-3 block">
              {copy.portfolioBadge}
            </span>
            <h2 className="m-0 text-h1 sm:text-[2.75rem] font-outfit text-txt-primary tracking-tight">
              {copy.portfolioTitle}
            </h2>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div className="flex gap-3 sm:gap-4 overflow-x-auto scrollbar-hide px-4 md:px-7 pb-4">
            {GALLERY.map((src, i) => (
              <div
                key={src}
                className="relative shrink-0 w-[280px] sm:w-[340px] h-[200px] sm:h-[240px] rounded-2xl overflow-hidden group cursor-pointer bg-navy-dark"
              >
                <Image
                  src={src}
                  alt={`${copy.galleryAlt} ${i + 1}`}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-navy-dark/0 group-hover:bg-navy-dark/20 transition-colors" />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                    <Play size={20} className="text-white ml-0.5" fill="white" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section id="packages" className="bg-white border-y border-line scroll-mt-20">
        <div className="max-w-container mx-auto px-4 md:px-7 py-16 sm:py-28">
          <Reveal>
            <div className="text-center mb-12 sm:mb-20">
              <span className="text-label text-gold font-outfit uppercase tracking-[0.2em] mb-3 block">
                {copy.packagesBadge}
              </span>
              <h2 className="m-0 text-h1 sm:text-[2.75rem] font-outfit text-txt-primary tracking-tight">
                {copy.packagesTitle}
              </h2>
              <p className="m-0 mt-3 text-body-sm font-jakarta text-txt-placeholder max-w-md mx-auto">
                {copy.packagesText}
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 max-w-4xl mx-auto">
            {copy.packages.map((pkg, i) => (
              <Reveal key={pkg.name} delay={i * 100}>
                <div
                  className={`relative rounded-2xl-plus p-7 sm:p-8 h-full flex flex-col transition-shadow duration-300 ${
                    pkg.highlighted
                      ? "bg-navy text-white shadow-[0_24px_64px_rgba(6,45,96,0.25)]"
                      : "bg-surface-card border border-line hover:shadow-card-hover"
                  }`}
                >
                  {pkg.highlighted && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-5 py-1.5 rounded-full bg-gold text-micro font-outfit font-bold text-white uppercase tracking-wider shadow-[0_4px_12px_rgba(201,169,110,0.4)]">
                      {copy.popular}
                    </div>
                  )}

                  <h3
                    className={`m-0 text-h3 font-outfit ${
                      pkg.highlighted ? "text-white" : "text-txt-primary"
                    }`}
                  >
                    {pkg.name}
                  </h3>
                  <p
                    className={`m-0 mt-1 text-caption font-jakarta ${
                      pkg.highlighted ? "text-white/40" : "text-txt-placeholder"
                    }`}
                  >
                    {pkg.description}
                  </p>

                  <div className="mt-6 mb-7">
                    <span
                      className={`text-[1.75rem] font-outfit font-bold tabular-nums leading-none ${
                        pkg.highlighted ? "text-gold" : "text-navy"
                      }`}
                    >
                      {pkg.price}
                    </span>
                    {pkg.unit && (
                      <span
                        className={`text-caption font-jakarta ml-2 ${
                          pkg.highlighted ? "text-white/30" : "text-txt-disabled"
                        }`}
                      >
                        {pkg.unit}
                      </span>
                    )}
                  </div>

                  <ul className="space-y-3 mb-8 flex-1">
                    {pkg.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                            pkg.highlighted ? "bg-gold/20" : "bg-success/10"
                          }`}
                        >
                          <Check
                            size={11}
                            className={pkg.highlighted ? "text-gold" : "text-success"}
                            strokeWidth={3}
                          />
                        </div>
                        <span
                          className={`text-body-sm font-jakarta ${
                            pkg.highlighted ? "text-white/70" : "text-txt-muted"
                          }`}
                        >
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <button
                    className={`w-full py-4 rounded-xl text-body-sm font-bold font-outfit border-none cursor-pointer transition-all duration-300 ${
                      pkg.highlighted
                        ? "bg-white text-navy hover:bg-gold hover:text-white shadow-[0_4px_16px_rgba(255,255,255,0.15)]"
                        : "bg-navy text-white hover:bg-navy-light"
                    }`}
                  >
                    {copy.leaveRequest}
                  </button>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-container mx-auto px-4 md:px-7 py-16 sm:py-28">
        <Reveal>
          <div className="text-center mb-12 sm:mb-16">
            <span className="text-label text-gold font-outfit uppercase tracking-[0.2em] mb-3 block">
              {copy.testimonialsBadge}
            </span>
            <h2 className="m-0 text-h1 sm:text-[2.75rem] font-outfit text-txt-primary tracking-tight">
              {copy.testimonialsTitle}
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-4xl mx-auto">
          {copy.testimonials.map((testimonial, i) => (
            <Reveal key={testimonial.name} delay={i * 80}>
              <div className="bg-white rounded-2xl-plus border border-line p-6 sm:p-7 h-full flex flex-col hover:shadow-card-hover transition-shadow duration-300">
                <div className="flex items-center gap-0.5 mb-5">
                  {Array.from({ length: testimonial.rating }).map((_, j) => (
                    <Star key={j} size={15} fill="#C9A96E" color="#C9A96E" />
                  ))}
                </div>

                <p className="m-0 text-body-sm font-jakarta text-txt-muted leading-relaxed flex-1">
                  &ldquo;{testimonial.text}&rdquo;
                </p>

                <div className="mt-6 pt-5 border-t border-line flex items-center gap-3">
                  <div className="relative w-10 h-10 rounded-full overflow-hidden shrink-0 bg-surface-light">
                    <Image
                      src={testimonial.avatar}
                      alt={testimonial.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <div className="text-body-sm font-bold font-outfit text-txt-primary">
                      {testimonial.name}
                    </div>
                    <div className="text-micro text-txt-placeholder font-jakarta">
                      {testimonial.event}
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="max-w-container mx-auto px-4 md:px-7 pb-16 sm:pb-28">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl min-h-[360px] sm:min-h-[400px]">
            <Image
              src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1400&h=600&fit=crop&q=80"
              alt="Event celebration"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-navy-dark/95 via-navy-dark/80 to-navy-dark/50" />

            <div className="relative h-full flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 p-8 sm:p-12 lg:p-16">
              <div className="max-w-lg">
                <h2 className="m-0 text-h1 sm:text-[2.25rem] font-outfit font-bold text-white tracking-tight leading-tight">
                  {copy.ctaTitleTop}
                  <br />
                  <span className="text-gold">{copy.ctaTitleBottom}</span>
                </h2>
                <p className="m-0 mt-4 text-body-sm font-jakarta text-white/40 leading-relaxed max-w-md">
                  {copy.ctaText}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href="tel:+998770609090"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-xl bg-white text-navy text-body-sm font-bold font-outfit hover:bg-gold hover:text-white transition-all duration-300 shadow-[0_4px_24px_rgba(0,0,0,0.15)]"
                >
                  <Phone size={16} />
                  +998 77 060 90 90
                </a>
                <a
                  href="https://t.me/getspace_uz"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/15 text-body-sm font-medium font-jakarta text-white/80 hover:bg-white/20 transition-all"
                >
                  <MessageCircle size={16} />
                  {copy.telegram}
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
