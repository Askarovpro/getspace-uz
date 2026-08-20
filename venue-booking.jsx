import { useState, useEffect, useRef } from "react";

/* ═══════════════════════════════════════════
   DATA
   ═══════════════════════════════════════════ */
const VENUES = [
  { id: 1, name: "Grand Ballroom", studio: "Royal Events Center", address: "ул. Навои 28, Ташкент", area: 320, height: 6, price: 2500000, rating: 4.9, reviews: 47, tags: ["top","online"], online: true, lat: 41.311, lng: 69.279, gradient: "linear-gradient(135deg, #062D60 0%, #0A4A8F 50%, #1565C0 100%)", type: "ballroom", capacity: 250, description: "Роскошный бальный зал с хрустальными люстрами и мраморными полами. Идеально подходит для свадеб, корпоративных мероприятий и гала-вечеров. Панорамные окна с видом на город.", amenities: ["Wi-Fi","Парковка","Кухня","Звук и свет","Кондиционер","Гардероб","Сцена","Проектор"], images: 6, reviewsList: [{name:"Мадина К.",rating:5,text:"Провели свадьбу на 200 гостей. Всё было идеально!",date:"2 нед. назад"},{name:"Алишер Р.",rating:5,text:"Отличный зал для корпоратива. Рекомендую!",date:"1 мес. назад"},{name:"Нилуфар С.",rating:4,text:"Красивый зал, но парковка маловата.",date:"2 мес. назад"}] },
  { id: 2, name: "Ivory Hall", studio: "Pearl Palace", address: "ул. Амира Темура 45, Ташкент", area: 180, height: 4, price: 1800000, rating: 4.8, reviews: 32, tags: ["top"], online: false, lat: 41.299, lng: 69.240, gradient: "linear-gradient(135deg, #1A1A2E 0%, #16213E 50%, #0F3460 100%)", type: "hall", capacity: 120, description: "Элегантный зал в классическом стиле. Высокие потолки, антикварная мебель и тёплое освещение создают атмосферу утончённости.", amenities: ["Wi-Fi","Парковка","Кондиционер","Гардероб","Проектор"], images: 4, reviewsList: [{name:"Дильноза М.",rating:5,text:"Атмосфера просто волшебная. Гости были в восторге.",date:"3 нед. назад"},{name:"Бахтиёр А.",rating:4,text:"Хороший зал, но нет своей кухни.",date:"1 мес. назад"}] },
  { id: 3, name: "Crystal Terrace", studio: "Starlight Venues", address: "ул. Шота Руставели 12, Ташкент", area: 250, height: 5, price: 3200000, rating: 4.7, reviews: 28, tags: ["online"], online: true, lat: 41.325, lng: 69.288, gradient: "linear-gradient(135deg, #2C3E50 0%, #3498DB 100%)", type: "terrace", capacity: 180, description: "Открытая терраса с видом на горы. Стеклянная крыша позволяет проводить мероприятия в любую погоду. Современный дизайн.", amenities: ["Wi-Fi","Парковка","Кухня","Звук и свет","Кондиционер","Терраса"], images: 8, reviewsList: [{name:"Камола И.",rating:5,text:"Вид с террасы — это что-то невероятное!",date:"1 нед. назад"},{name:"Фаррух Т.",rating:4,text:"Очень красиво, но дорого.",date:"3 нед. назад"}] },
  { id: 4, name: "Garden Pavilion", studio: "Green Oasis", address: "ул. Бабура 67, Ташкент", area: 400, height: 8, price: 4000000, rating: 4.9, reviews: 61, tags: ["top","online"], online: true, lat: 41.290, lng: 69.260, gradient: "linear-gradient(135deg, #0B3D2E 0%, #1B6B4A 50%, #27AE60 100%)", type: "garden", capacity: 350, description: "Просторный павильон в живописном саду. Фонтаны, зелёные аллеи и цветущие клумбы. Идеален для летних свадеб.", amenities: ["Парковка","Кухня","Звук и свет","Сад","Фонтан","Беседки","Детская площадка"], images: 12, reviewsList: [{name:"Шахноза Б.",rating:5,text:"Лучшее место для летней свадьбы в Ташкенте!",date:"5 дней назад"},{name:"Ойбек Н.",rating:5,text:"Сад просто сказочный. Фотографии получились шикарные.",date:"2 нед. назад"},{name:"Гулнора Х.",rating:5,text:"Детская площадка — огромный плюс для семейных праздников.",date:"1 мес. назад"}] },
  { id: 5, name: "Loft Studio", studio: "Urban Space", address: "ул. Мустакиллик 33, Ташкент", area: 120, height: 3.5, price: 800000, rating: 4.5, reviews: 19, tags: [], online: false, lat: 41.318, lng: 69.252, gradient: "linear-gradient(135deg, #2C2C2C 0%, #555 50%, #888 100%)", type: "loft", capacity: 60, description: "Стильный лофт с кирпичными стенами и индустриальным декором. Подходит для фотосессий, дней рождений и небольших вечеринок.", amenities: ["Wi-Fi","Кондиционер","Звук и свет","Кухня мини"], images: 5, reviewsList: [{name:"Тимур В.",rating:5,text:"Крутой лофт для фотосессий!",date:"1 мес. назад"},{name:"Лола С.",rating:4,text:"Маленький, но уютный. Для 30 человек — идеально.",date:"2 мес. назад"}] },
  { id: 6, name: "Silk Road Lounge", studio: "Heritage Hall", address: "ул. Чиланзар 8, Ташкент", area: 200, height: 4.5, price: 2200000, rating: 4.6, reviews: 35, tags: ["top"], online: true, lat: 41.285, lng: 69.220, gradient: "linear-gradient(135deg, #6B3A2A 0%, #C9A96E 100%)", type: "lounge", capacity: 150, description: "Восточный стиль с элементами Великого Шёлкового Пути. Ручная вышивка, резное дерево и мягкое освещение.", amenities: ["Wi-Fi","Парковка","Кухня","Кондиционер","Гардероб","VIP-зона"], images: 7, reviewsList: [{name:"Азиза Р.",rating:5,text:"Интерьер — произведение искусства!",date:"2 нед. назад"},{name:"Жасур М.",rating:4,text:"Отличная кухня и обслуживание.",date:"1 мес. назад"}] },
  { id: 7, name: "Минимал Зал", studio: "White Box Studio", address: "ул. Юнусабад 15, Ташкент", area: 90, height: 3, price: 600000, rating: 4.4, reviews: 12, tags: ["online"], online: true, lat: 41.340, lng: 69.285, gradient: "linear-gradient(135deg, #E0E0E0 0%, #9E9E9E 100%)", type: "minimal", capacity: 40, description: "Минималистичное белое пространство. Чистые линии, естественный свет. Отлично для камерных мероприятий и презентаций.", amenities: ["Wi-Fi","Кондиционер","Проектор","Флипчарт"], images: 3, reviewsList: [{name:"Санжар К.",rating:4,text:"Чисто, аккуратно, всё для работы есть.",date:"3 нед. назад"}] },
  { id: 8, name: "Royal Banquet", studio: "Samarkand Palace", address: "ул. Мирзо Улугбека 99, Ташкент", area: 500, height: 7, price: 5500000, rating: 5.0, reviews: 73, tags: ["top","online"], online: true, lat: 41.335, lng: 69.270, gradient: "linear-gradient(135deg, #062D60 0%, #1A237E 50%, #4A148C 100%)", type: "banquet", capacity: 450, description: "Величественный банкетный зал в стиле дворцов Самарканда. Золотая лепнина, мозаика и купольный потолок. Лучший выбор для больших торжеств.", amenities: ["Wi-Fi","Парковка","Кухня","Звук и свет","Кондиционер","Гардероб","Сцена","Проектор","VIP-зона","Комната невесты"], images: 15, reviewsList: [{name:"Малика Д.",rating:5,text:"Свадьба мечты! Зал просто дворец!",date:"3 дня назад"},{name:"Ислом Б.",rating:5,text:"Лучший зал в Ташкенте, без вопросов.",date:"1 нед. назад"},{name:"Феруза А.",rating:5,text:"Обслуживание на высшем уровне.",date:"2 нед. назад"},{name:"Хусан О.",rating:5,text:"Провели юбилей отца. Всё было великолепно!",date:"1 мес. назад"}] },
];

const AMENITY_ICONS = {
  "Wi-Fi": "M5 12.55a11 11 0 0114 0M8.53 16.11a6 6 0 016.95 0M12 20h.01",
  "Парковка": "M5 18v-7l7-5 7 5v7M9 18v-4h6v4",
  "Кухня": "M3 11h18M5 11V7a2 2 0 012-2h10a2 2 0 012 2v4M7 11v8h10v-8",
  "Звук и свет": "M12 3v1m0 16v1m-8-9H3m18 0h-1m-2.6-6.4l-.7.7M7.3 16.7l-.7.7m12.8 0l-.7-.7M7.3 7.3l-.7-.7",
  "Кондиционер": "M8 16l-4 4m0-4l4 4m8-4l4 4m0-4l-4 4M3 8h18M3 12h18",
  "Гардероб": "M12 2L2 7h20L12 2zM4 7v13h16V7",
  "Сцена": "M2 20h20M4 20V10l8-6 8 6v10",
  "Проектор": "M3 7h18v10H3V7zm6 10v3m6-3v3",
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

const FILTER_SECTIONS = [
  { key: "event", label: "Тип мероприятия", options: ["Свадьба", "Корпоратив", "День рождения", "Конференция", "Фотосессия"] },
  { key: "capacity", label: "Вместимость", options: ["до 50", "50–100", "100–200", "200–500", "500+"] },
  { key: "amenities", label: "Удобства", options: ["Парковка", "Wi-Fi", "Кухня", "Звук и свет", "Кондиционер"] },
  { key: "style", label: "Стиль интерьера", options: ["Классика", "Лофт", "Минимализм", "Восточный", "Модерн"] },
];

const fmt = (p) => p.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");

const typeIcons = {
  ballroom: <svg width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.4"><path d="M6 40h36M10 40V20l14-12 14 12v20M18 40v-10h12v10"/><circle cx="24" cy="24" r="3"/></svg>,
  hall: <svg width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.4"><rect x="8" y="12" width="32" height="24" rx="2"/><path d="M8 20h32M16 12v24M32 12v24"/></svg>,
  terrace: <svg width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.4"><path d="M4 36h40M8 36V24h32v12M14 24v-6h20v6"/><circle cx="24" cy="12" r="4"/></svg>,
  garden: <svg width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.4"><path d="M24 40V24"/><path d="M16 28c0-6 8-16 8-16s8 10 8 16-3.6 8-8 8-8-2-8-8z"/></svg>,
  loft: <svg width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.4"><rect x="6" y="10" width="36" height="28" rx="1"/><path d="M6 22h36M18 10v28M30 10v28"/></svg>,
  lounge: <svg width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.4"><path d="M10 32c0-4 2-6 6-6h16c4 0 6 2 6 6v4H10v-4z"/><path d="M14 26v-6a10 10 0 0120 0v6"/></svg>,
  minimal: <svg width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.4"><rect x="10" y="10" width="28" height="28" rx="2"/><line x1="24" y1="10" x2="24" y2="38"/></svg>,
  banquet: <svg width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.4"><ellipse cx="24" cy="30" rx="16" ry="6"/><path d="M24 8l-3 8h6l-3-8z"/><path d="M20 16c-6 2-12 8-12 14M28 16c6 2 12 8 12 14"/></svg>,
};

/* ═══════════════════════════════════════════
   SHARED COMPONENTS
   ═══════════════════════════════════════════ */
function VenuePlaceholder({ venue, hovered, height = 196 }) {
  return (
    <div style={{ width:"100%", height, background: venue.gradient, display:"flex", alignItems:"center", justifyContent:"center", position:"relative", overflow:"hidden", transition:"transform 0.55s cubic-bezier(0.4,0,0.2,1)", transform: hovered ? "scale(1.06)" : "scale(1)" }}>
      <div style={{ position:"absolute", inset:0, opacity:0.06, backgroundImage:"url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='256' height='256' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")" }} />
      <div style={{ position:"absolute", top:-40, right:-40, width:140, height:140, borderRadius:"50%", border:"1px solid rgba(255,255,255,0.07)" }} />
      <div style={{ position:"absolute", bottom:-25, left:-25, width:90, height:90, borderRadius:"50%", border:"1px solid rgba(255,255,255,0.05)" }} />
      <div style={{ opacity: hovered ? 0.9 : 0.6, transition:"all 0.4s", transform: hovered ? "scale(1.08)" : "scale(1)" }}>
        {typeIcons[venue.type] || typeIcons.hall}
      </div>
      <div style={{ position:"absolute", bottom:14, right:14, background:"rgba(0,0,0,0.45)", backdropFilter:"blur(10px)", borderRadius:8, padding:"4px 10px", display:"flex", alignItems:"center", gap:5, color:"rgba(255,255,255,0.85)", fontSize:"11px", fontWeight:600, fontFamily:"'Plus Jakarta Sans', sans-serif" }}>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
        {venue.images} фото
      </div>
    </div>
  );
}

function Header({ onNavigate, currentPage }) {
  return (
    <header style={{ background:"#fff", borderBottom:"1px solid #ECEEF2", position:"sticky", top:0, zIndex:100 }}>
      <div style={{ maxWidth:1380, margin:"0 auto", padding:"0 28px", display:"flex", alignItems:"center", height:62, gap:24 }}>
        <div onClick={() => onNavigate("listing")} style={{ display:"flex", alignItems:"center", gap:9, flexShrink:0, cursor:"pointer" }}>
          <div style={{ width:32, height:32, borderRadius:9, background:"#062D60", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#C9A96E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          </div>
          <span style={{ fontSize:"17px", fontWeight:800, color:"#062D60", fontFamily:"'Outfit', sans-serif", letterSpacing:"-0.03em" }}>VENUE<span style={{ color:"#C9A96E" }}>HUB</span></span>
        </div>
        <nav style={{ display:"flex", gap:4 }}>
          {[{l:"Площадки",k:"listing"},{l:"Организаторы",k:"org"},{l:"Услуги",k:"serv"},{l:"Блог",k:"blog"}].map(({l,k}) => (
            <a key={k} onClick={() => k === "listing" && onNavigate("listing")} style={{ textDecoration:"none", padding:"7px 13px", borderRadius:9, fontSize:"13px", fontWeight: currentPage === k ? 650 : 500, fontFamily:"'Outfit', sans-serif", color: currentPage === k ? "#062D60" : "#6B7C93", background: currentPage === k ? "#EFF3FA" : "transparent", cursor:"pointer", transition:"all 0.2s" }}>{l}</a>
          ))}
        </nav>
        <div style={{ marginLeft:"auto", display:"flex", gap:7, alignItems:"center" }}>
          <button style={{ width:36, height:36, borderRadius:9, border:"1.5px solid #E8ECF0", background:"#fff", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#6B7C93" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
          </button>
          <button style={{ height:36, borderRadius:9, border:"none", background:"#062D60", color:"#fff", padding:"0 16px", fontSize:"12.5px", fontWeight:700, fontFamily:"'Outfit', sans-serif", cursor:"pointer", display:"flex", alignItems:"center", gap:6 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            Войти
          </button>
        </div>
      </div>
    </header>
  );
}

/* ═══════════════════════════════════════════
   LISTING PAGE
   ═══════════════════════════════════════════ */
function VenueCard({ venue, delay = 0, onSelect }) {
  const [liked, setLiked] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t); }, [delay]);

  return (
    <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onClick={() => onSelect(venue.id)}
      style={{ borderRadius:18, overflow:"hidden", background:"#fff", boxShadow: hovered ? "0 20px 48px rgba(6,45,96,0.10), 0 0 0 1px rgba(6,45,96,0.06)" : "0 1px 3px rgba(6,45,96,0.04), 0 0 0 1px rgba(6,45,96,0.04)", transition:"all 0.4s cubic-bezier(0.4,0,0.2,1)", transform: visible ? (hovered ? "translateY(-5px)" : "translateY(0)") : "translateY(20px)", opacity: visible ? 1 : 0, cursor:"pointer" }}>
      <div style={{ position:"relative", height:196, overflow:"hidden" }}>
        <VenuePlaceholder venue={venue} hovered={hovered} />
        <div style={{ position:"absolute", top:12, left:12, display:"flex", gap:6 }}>
          {venue.tags.includes("top") && <span style={{ background:"rgba(6,45,96,0.85)", backdropFilter:"blur(12px)", color:"#fff", padding:"4px 11px", borderRadius:7, fontSize:"10.5px", fontWeight:700, letterSpacing:"0.05em", fontFamily:"'Outfit', sans-serif" }}>ТОП</span>}
          {venue.tags.includes("online") && <span style={{ background:"rgba(201,169,110,0.88)", backdropFilter:"blur(12px)", color:"#fff", padding:"4px 11px", borderRadius:7, fontSize:"10.5px", fontWeight:700, fontFamily:"'Outfit', sans-serif" }}>ОНЛАЙН</span>}
        </div>
        <button onClick={e => { e.stopPropagation(); setLiked(!liked); }} style={{ position:"absolute", top:12, right:12, width:34, height:34, borderRadius:9, background:"rgba(255,255,255,0.9)", backdropFilter:"blur(8px)", border:"none", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", transition:"transform 0.25s", transform: liked ? "scale(1.12)" : "scale(1)" }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill={liked?"#E74C3C":"none"} stroke={liked?"#E74C3C":"#666"} strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
        </button>
      </div>
      <div style={{ padding:"16px 18px 20px" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:5 }}>
          <span style={{ fontSize:"11px", fontWeight:600, color:"#94A0B0", fontFamily:"'Plus Jakarta Sans', sans-serif", textTransform:"uppercase", letterSpacing:"0.06em" }}>{venue.studio}</span>
          <div style={{ display:"flex", alignItems:"center", gap:3.5 }}>
            <svg width="12" height="12" viewBox="0 0 20 20" fill="#C9A96E"><path d="M10 1.5l2.47 5.01 5.53.8-4 3.9.94 5.49L10 14.26 5.06 16.7 6 11.21l-4-3.9 5.53-.8z"/></svg>
            <span style={{ fontSize:"12.5px", fontWeight:700, color:"#1A2B45", fontFamily:"'Outfit', sans-serif" }}>{venue.rating}</span>
            <span style={{ fontSize:"11px", color:"#A8B3C0" }}>({venue.reviews})</span>
          </div>
        </div>
        <h3 style={{ margin:"0 0 7px", fontSize:"16.5px", fontWeight:700, color:"#0D1B2A", fontFamily:"'Outfit', sans-serif", lineHeight:1.3 }}>{venue.name}</h3>
        <div style={{ display:"flex", alignItems:"center", gap:5, color:"#7B8CA0" }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
          <span style={{ fontSize:"12px", fontFamily:"'Plus Jakarta Sans', sans-serif", fontWeight:500 }}>{venue.address}</span>
        </div>
        <div style={{ display:"flex", gap:5, marginTop:13, flexWrap:"wrap" }}>
          {[{icon:<><rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 9h18M9 3v18" opacity="0.4"/></>,l:`${venue.area} м²`},{icon:<><path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/></>,l:`${venue.height} м`}].map((s,i) => (
            <div key={i} style={{ display:"flex", alignItems:"center", gap:5, background:"#F3F5F8", borderRadius:7, padding:"5px 10px", color:"#5A6B7F", fontSize:"11.5px", fontWeight:600, fontFamily:"'Plus Jakarta Sans', sans-serif" }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">{s.icon}</svg>{s.l}
            </div>
          ))}
          {venue.online && <div style={{ display:"flex", alignItems:"center", gap:5, background:"#EAF5EF", borderRadius:7, padding:"5px 10px", color:"#1B7A4A", fontSize:"11.5px", fontWeight:600, fontFamily:"'Plus Jakarta Sans', sans-serif" }}><div style={{ width:5, height:5, borderRadius:"50%", background:"#27AE60" }}/>Доступно</div>}
        </div>
        <div style={{ marginTop:14, paddingTop:14, borderTop:"1px solid #F0F2F5", display:"flex", alignItems:"baseline", gap:5 }}>
          <span style={{ fontSize:"10.5px", color:"#A8B3C0", fontFamily:"'Plus Jakarta Sans', sans-serif", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em" }}>от</span>
          <span style={{ fontSize:"21px", fontWeight:800, color:"#062D60", fontFamily:"'Outfit', sans-serif", letterSpacing:"-0.02em" }}>{fmt(venue.price)}</span>
          <span style={{ fontSize:"12.5px", color:"#8896A6", fontFamily:"'Plus Jakarta Sans', sans-serif", fontWeight:500 }}>сум / час</span>
        </div>
      </div>
    </div>
  );
}

function FilterSection({ label, options, selected, onToggle, isOpen, onToggleOpen }) {
  return (
    <div style={{ borderBottom:"1px solid #ECEEF2" }}>
      <button onClick={onToggleOpen} style={{ width:"100%", display:"flex", justifyContent:"space-between", alignItems:"center", padding:"14px 0", background:"none", border:"none", cursor:"pointer", fontFamily:"'Outfit', sans-serif", fontSize:"13px", fontWeight:650, color:"#1A2B45" }}>
        {label}
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#8896A6" strokeWidth="2" style={{ transition:"transform 0.3s", transform: isOpen ? "rotate(180deg)" : "rotate(0)" }}><path d="M6 9l6 6 6-6"/></svg>
      </button>
      <div style={{ maxHeight: isOpen ? 280 : 0, overflow:"hidden", transition:"max-height 0.35s ease" }}>
        <div style={{ paddingBottom:14, display:"flex", flexDirection:"column", gap:9 }}>
          {options.map((opt) => {
            const active = selected.includes(opt);
            return (
              <label key={opt} onClick={() => onToggle(opt)} style={{ display:"flex", alignItems:"center", gap:9, cursor:"pointer", fontSize:"12.5px", color: active ? "#062D60" : "#5A6B7F", fontWeight: active ? 650 : 450, fontFamily:"'Plus Jakarta Sans', sans-serif", transition:"color 0.2s" }}>
                <div style={{ width:17, height:17, borderRadius:5, border:`1.5px solid ${active ? "#062D60" : "#CBD2DC"}`, background: active ? "#062D60" : "#fff", display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.2s", flexShrink:0 }}>
                  {active && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3"><path d="M5 12l5 5L19 7"/></svg>}
                </div>
                {opt}
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ListingPage({ onSelect }) {
  const [sortBy, setSortBy] = useState("recommended");
  const [filterOnline, setFilterOnline] = useState(false);
  const [filterReviews, setFilterReviews] = useState(false);
  const [view, setView] = useState("list");
  const [openFilters, setOpenFilters] = useState({ event:true, capacity:false, amenities:false, style:false });
  const [selectedFilters, setSelectedFilters] = useState({ event:[], capacity:[], amenities:[], style:[] });

  const toggleFilter = (section, value) => {
    setSelectedFilters(prev => ({ ...prev, [section]: prev[section].includes(value) ? prev[section].filter(v => v !== value) : [...prev[section], value] }));
  };

  const activeCount = Object.values(selectedFilters).flat().length + (filterOnline ? 1 : 0) + (filterReviews ? 1 : 0);

  let filtered = VENUES.filter(v => {
    if (filterOnline && !v.online) return false;
    if (filterReviews && v.reviews === 0) return false;
    return true;
  });
  if (sortBy === "price_asc") filtered = [...filtered].sort((a,b) => a.price - b.price);
  else if (sortBy === "price_desc") filtered = [...filtered].sort((a,b) => b.price - a.price);
  else if (sortBy === "rating") filtered = [...filtered].sort((a,b) => b.rating - a.rating);

  const FakeMap = () => {
    const [hov, setHov] = useState(null);
    const minLat=41.275,maxLat=41.350,minLng=69.200,maxLng=69.310;
    const toX=lng=>((lng-minLng)/(maxLng-minLng))*100;
    const toY=lat=>100-((lat-minLat)/(maxLat-minLat))*100;
    return (
      <div style={{ width:"100%", height:"100%", background:"#EDF0F5", position:"relative", overflow:"hidden" }}>
        <svg width="100%" height="100%" style={{ position:"absolute", inset:0 }}>
          <defs><pattern id="mapgrid" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M 60 0 L 0 0 0 60" fill="none" stroke="#D5DAE3" strokeWidth="0.5"/></pattern></defs>
          <rect width="100%" height="100%" fill="url(#mapgrid)"/>
          <line x1="0" y1="45%" x2="100%" y2="45%" stroke="#C5CDD6" strokeWidth="2.5" strokeLinecap="round"/>
          <line x1="35%" y1="0" x2="55%" y2="100%" stroke="#C5CDD6" strokeWidth="2" strokeLinecap="round"/>
          <line x1="10%" y1="70%" x2="90%" y2="65%" stroke="#C5CDD6" strokeWidth="1.5" strokeLinecap="round"/>
          <line x1="65%" y1="5%" x2="45%" y2="95%" stroke="#D0D7E0" strokeWidth="1" strokeDasharray="8 5"/>
        </svg>
        <div style={{ position:"absolute", top:18, left:18, zIndex:10, background:"#fff", borderRadius:14, padding:"12px 18px", boxShadow:"0 4px 20px rgba(6,45,96,0.07), 0 0 0 1px rgba(6,45,96,0.04)", display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:7, height:7, borderRadius:"50%", background:"#062D60" }}/>
          <div>
            <div style={{ fontFamily:"'Outfit', sans-serif", fontSize:"14px", fontWeight:700, color:"#062D60" }}>Ташкент</div>
            <div style={{ fontFamily:"'Plus Jakarta Sans', sans-serif", fontSize:"11.5px", color:"#8896A6", fontWeight:500, marginTop:1 }}>{filtered.length} площадок</div>
          </div>
        </div>
        <div style={{ position:"absolute", top:18, right:18, display:"flex", flexDirection:"column", gap:1, zIndex:10 }}>
          {["+","−"].map((s,i) => (
            <button key={s} style={{ width:40, height:40, border:"none", cursor:"pointer", background:"#fff", color:"#062D60", fontSize:"17px", fontWeight:300, borderRadius: i===0 ? "11px 11px 2px 2px" : "2px 2px 11px 11px", boxShadow:"0 2px 10px rgba(6,45,96,0.07), 0 0 0 1px rgba(6,45,96,0.04)", display:"flex", alignItems:"center", justifyContent:"center" }}>{s}</button>
          ))}
        </div>
        {filtered.map(v => {
          const isH = hov === v.id;
          return (
            <div key={v.id} onMouseEnter={() => setHov(v.id)} onMouseLeave={() => setHov(null)} onClick={() => onSelect(v.id)}
              style={{ position:"absolute", left:`${toX(v.lng)}%`, top:`${toY(v.lat)}%`, transform:"translate(-50%,-100%)", zIndex: isH ? 30 : 5, cursor:"pointer" }}>
              <div style={{ padding:"5px 12px", borderRadius:9, background: isH ? "#C9A96E" : "#062D60", color:"#fff", fontSize:"12px", fontWeight:700, fontFamily:"'Outfit', sans-serif", boxShadow: isH ? "0 8px 24px rgba(6,45,96,0.28)" : "0 3px 12px rgba(6,45,96,0.18)", transition:"all 0.25s cubic-bezier(0.4,0,0.2,1)", transform: isH ? "scale(1.1)" : "scale(1)", whiteSpace:"nowrap" }}>
                {fmt(v.price)} сум
              </div>
              <div style={{ width:8, height:8, background: isH ? "#C9A96E" : "#062D60", borderRadius:"0 0 2px 2px", transform:"rotate(45deg)", margin:"-4px auto 0", transition:"background 0.25s" }}/>
              {isH && (
                <div style={{ position:"absolute", bottom:"calc(100% + 12px)", left:"50%", transform:"translateX(-50%)", background:"#fff", borderRadius:14, padding:"14px 16px", width:220, boxShadow:"0 10px 36px rgba(0,0,0,0.13)", animation:"popIn 0.2s ease" }}>
                  <div style={{ fontSize:"14px", fontWeight:700, color:"#0D1B2A", fontFamily:"'Outfit', sans-serif" }}>{v.name}</div>
                  <div style={{ fontSize:"11px", color:"#8896A6", fontFamily:"'Plus Jakarta Sans', sans-serif", marginTop:2 }}>{v.studio}</div>
                  <div style={{ display:"flex", alignItems:"center", gap:4, marginTop:7 }}>
                    <svg width="11" height="11" viewBox="0 0 20 20" fill="#C9A96E"><path d="M10 1.5l2.47 5.01 5.53.8-4 3.9.94 5.49L10 14.26 5.06 16.7 6 11.21l-4-3.9 5.53-.8z"/></svg>
                    <span style={{ fontSize:"12px", fontWeight:700, color:"#1A2B45", fontFamily:"'Outfit', sans-serif" }}>{v.rating}</span>
                    <span style={{ fontSize:"10.5px", color:"#A8B3C0" }}>· {v.area} м² · {v.height} м</span>
                  </div>
                  <div style={{ position:"absolute", bottom:-6, left:"50%", transform:"translateX(-50%) rotate(45deg)", width:12, height:12, background:"#fff" }}/>
                </div>
              )}
            </div>
          );
        })}
        <style>{`@keyframes popIn{from{opacity:0;transform:translateX(-50%) translateY(5px) scale(.96)}to{opacity:1;transform:translateX(-50%) translateY(0) scale(1)}}`}</style>
      </div>
    );
  };

  return (
    <>
      {/* Title Bar */}
      <div style={{ background:"#fff", borderBottom:"1px solid #ECEEF2" }}>
        <div style={{ maxWidth:1380, margin:"0 auto", padding:"16px 28px", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:14 }}>
          <div>
            <h1 style={{ margin:0, fontSize:"22px", fontWeight:800, color:"#0D1B2A", fontFamily:"'Outfit', sans-serif", letterSpacing:"-0.02em" }}>Аренда площадок в <span style={{ color:"#062D60", position:"relative", display:"inline-block" }}>Ташкенте<span style={{ position:"absolute", bottom:-1, left:0, right:0, height:2.5, background:"#C9A96E", borderRadius:2, opacity:0.45 }}/></span></h1>
            <p style={{ margin:"4px 0 0", fontSize:"13px", color:"#8896A6", fontWeight:500 }}>Найдено <strong style={{ color:"#062D60", fontWeight:700 }}>{filtered.length}</strong> площадок</p>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ padding:"8px 30px 8px 12px", borderRadius:9, border:"1.5px solid #E8ECF0", fontSize:"12.5px", fontWeight:600, fontFamily:"'Plus Jakarta Sans', sans-serif", color:"#3D4F66", background:"#fff", cursor:"pointer", outline:"none", appearance:"none", backgroundImage:`url("data:image/svg+xml,%3Csvg width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='%238896A6' stroke-width='2' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat:"no-repeat", backgroundPosition:"right 10px center" }}>
              <option value="recommended">Рекомендуемые</option>
              <option value="price_asc">Цена ↑</option>
              <option value="price_desc">Цена ↓</option>
              <option value="rating">По рейтингу</option>
            </select>
            {/* View Toggle */}
            <div style={{ display:"flex", background:"#F0F3F7", borderRadius:11, padding:3 }}>
              {[
                { key:"map", icon:<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>, label:"Карта" },
                { key:"list", icon:<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>, label:"Список" },
              ].map(({ key, icon, label }) => (
                <button key={key} onClick={() => setView(key)} style={{ display:"flex", alignItems:"center", gap:6, padding:"7px 18px", borderRadius:9, border:"none", cursor:"pointer", fontSize:"12.5px", fontWeight:700, fontFamily:"'Outfit', sans-serif", background: view===key ? "#062D60" : "transparent", color: view===key ? "#fff" : "#6B7C93", transition:"all 0.25s" }}>{icon}{label}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Content: Sidebar + Main */}
      <div style={{ maxWidth:1380, margin:"0 auto", padding:"22px 28px", display:"flex", gap:22 }}>

        {/* ── SIDEBAR ── */}
        <aside style={{ width:258, flexShrink:0, background:"#fff", borderRadius:16, padding:"20px", height:"fit-content", position:"sticky", top:84, border:"1px solid #ECEEF2" }}>
          {/* Radio */}
          <div style={{ display:"flex", flexDirection:"column", gap:10, paddingBottom:14, borderBottom:"1px solid #ECEEF2" }}>
            {["По залам","По студиям"].map((label,i) => (
              <label key={label} style={{ display:"flex", alignItems:"center", gap:9, cursor:"pointer", fontSize:"13px", fontWeight: i===0 ? 700 : 450, fontFamily:"'Outfit', sans-serif", color: i===0 ? "#062D60" : "#5A6B7F" }}>
                <div style={{ width:17, height:17, borderRadius:"50%", border:`1.5px solid ${i===0 ? "#062D60" : "#CBD2DC"}`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                  {i===0 && <div style={{ width:8, height:8, borderRadius:"50%", background:"#062D60" }}/>}
                </div>
                {label}
              </label>
            ))}
          </div>

          {/* Quick filters */}
          <div style={{ display:"flex", flexDirection:"column", gap:10, padding:"14px 0", borderBottom:"1px solid #ECEEF2" }}>
            {[
              { label:"Онлайн-бронирование", count:55, c:filterOnline, fn:() => setFilterOnline(!filterOnline) },
              { label:"С отзывами", count:17, c:filterReviews, fn:() => setFilterReviews(!filterReviews) },
            ].map(({ label, count, c, fn }) => (
              <label key={label} onClick={fn} style={{ display:"flex", alignItems:"center", gap:9, cursor:"pointer", fontSize:"12.5px", color: c ? "#062D60" : "#5A6B7F", fontWeight: c ? 650 : 450, fontFamily:"'Plus Jakarta Sans', sans-serif" }}>
                <div style={{ width:17, height:17, borderRadius:5, border:`1.5px solid ${c ? "#062D60" : "#CBD2DC"}`, background: c ? "#062D60" : "#fff", display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.2s", flexShrink:0 }}>
                  {c && <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5"><path d="M5 12l5 5L19 7"/></svg>}
                </div>
                {label}
                <span style={{ color:"#B0B8C4", fontSize:"11px", marginLeft:"auto" }}>({count})</span>
              </label>
            ))}
          </div>

          {/* Expandable filters */}
          {FILTER_SECTIONS.map(s => (
            <FilterSection key={s.key} label={s.label} options={s.options}
              selected={selectedFilters[s.key]}
              onToggle={val => toggleFilter(s.key, val)}
              isOpen={openFilters[s.key]}
              onToggleOpen={() => setOpenFilters(p => ({ ...p, [s.key]: !p[s.key] }))}
            />
          ))}

          {/* Actions */}
          <div style={{ marginTop:18, display:"flex", flexDirection:"column", gap:8 }}>
            <button style={{ width:"100%", padding:"12px", borderRadius:11, border:"none", background:"#062D60", color:"#fff", fontSize:"13px", fontWeight:700, fontFamily:"'Outfit', sans-serif", cursor:"pointer", transition:"background 0.2s", position:"relative" }}
              onMouseEnter={e => e.target.style.background="#0A4A8F"}
              onMouseLeave={e => e.target.style.background="#062D60"}>
              Показать площадки
              {activeCount > 0 && (
                <span style={{ position:"absolute", top:-5, right:-5, width:20, height:20, borderRadius:"50%", background:"#C9A96E", color:"#fff", fontSize:"10.5px", fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 2px 6px rgba(201,169,110,0.4)" }}>{activeCount}</span>
              )}
            </button>
            <button onClick={() => { setSelectedFilters({ event:[], capacity:[], amenities:[], style:[] }); setFilterOnline(false); setFilterReviews(false); }}
              style={{ width:"100%", padding:"10px", borderRadius:11, border:"1.5px solid #E8ECF0", background:"#fff", color:"#6B7C93", fontSize:"12.5px", fontWeight:600, fontFamily:"'Plus Jakarta Sans', sans-serif", cursor:"pointer", transition:"all 0.2s" }}
              onMouseEnter={e => { e.target.style.borderColor="#062D60"; e.target.style.color="#062D60"; }}
              onMouseLeave={e => { e.target.style.borderColor="#E8ECF0"; e.target.style.color="#6B7C93"; }}>
              Сбросить
            </button>
          </div>
        </aside>

        {/* ── MAIN CONTENT ── */}
        <main style={{ flex:1, minWidth:0 }}>
          {view === "list" ? (
            <>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(290px, 1fr))", gap:20 }}>
                {filtered.map((v,i) => <VenueCard key={v.id} venue={v} delay={i * 55} onSelect={onSelect} />)}
              </div>
              {filtered.length === 0 && (
                <div style={{ textAlign:"center", padding:"70px 20px" }}>
                  <div style={{ width:56, height:56, borderRadius:16, background:"#F0F3F7", margin:"0 auto 16px", display:"flex", alignItems:"center", justifyContent:"center" }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8896A6" strokeWidth="1.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/><path d="M8 11h6"/></svg>
                  </div>
                  <h3 style={{ fontSize:"17px", fontWeight:700, color:"#1A2B45", fontFamily:"'Outfit', sans-serif" }}>Ничего не найдено</h3>
                  <p style={{ fontSize:"13px", color:"#8896A6", marginTop:5 }}>Попробуйте изменить параметры поиска</p>
                </div>
              )}
            </>
          ) : (
            <div style={{ height:"calc(100vh - 190px)", borderRadius:16, overflow:"hidden", border:"1px solid #ECEEF2" }}>
              <FakeMap />
            </div>
          )}
        </main>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════
   VENUE DETAIL PAGE
   ═══════════════════════════════════════════ */
function DetailPage({ venueId, onBack, onNavigate }) {
  const venue = VENUES.find(v => v.id === venueId);
  const [activeTab, setActiveTab] = useState("info");
  const [showInquiry, setShowInquiry] = useState(false);
  const [liked, setLiked] = useState(false);
  const [inquiryForm, setInquiryForm] = useState({ name:"", phone:"", date:"", guests:"", message:"" });
  const [inquirySent, setInquirySent] = useState(false);
  const [heroHover, setHeroHover] = useState(false);

  if (!venue) return null;

  const similar = VENUES.filter(v => v.id !== venue.id).slice(0, 3);
  const inputStyle = { width:"100%", padding:"12px 16px", borderRadius:11, border:"1.5px solid #E0E4EA", fontSize:"13.5px", fontFamily:"'Plus Jakarta Sans', sans-serif", outline:"none", color:"#1A2B45", transition:"border-color 0.2s, box-shadow 0.2s", background:"#FAFBFC", boxSizing:"border-box" };

  return (
    <div>
      {/* Breadcrumb */}
      <div style={{ background:"#fff", borderBottom:"1px solid #ECEEF2" }}>
        <div style={{ maxWidth:1380, margin:"0 auto", padding:"12px 28px", display:"flex", alignItems:"center", gap:8 }}>
          <span onClick={onBack} style={{ fontSize:"12.5px", color:"#8896A6", cursor:"pointer", fontFamily:"'Plus Jakarta Sans', sans-serif", fontWeight:500, transition:"color 0.2s" }} onMouseEnter={e => e.target.style.color="#062D60"} onMouseLeave={e => e.target.style.color="#8896A6"}>Площадки</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#B0B8C4" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
          <span style={{ fontSize:"12.5px", color:"#8896A6", cursor:"pointer", fontFamily:"'Plus Jakarta Sans', sans-serif", fontWeight:500 }} onClick={onBack}>{venue.studio}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#B0B8C4" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
          <span style={{ fontSize:"12.5px", color:"#062D60", fontFamily:"'Plus Jakarta Sans', sans-serif", fontWeight:600 }}>{venue.name}</span>
        </div>
      </div>

      <div style={{ maxWidth:1380, margin:"0 auto", padding:"24px 28px" }}>
        {/* Hero Gallery */}
        <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr 1fr", gridTemplateRows:"220px 220px", gap:8, borderRadius:20, overflow:"hidden", marginBottom:28 }}>
          <div style={{ gridRow:"1/3", position:"relative", overflow:"hidden", cursor:"pointer" }} onMouseEnter={() => setHeroHover(true)} onMouseLeave={() => setHeroHover(false)}>
            <VenuePlaceholder venue={venue} hovered={heroHover} height="100%" />
            <div style={{ position:"absolute", inset:0, background:"linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 50%)" }} />
            <div style={{ position:"absolute", bottom:24, left:24 }}>
              <div style={{ display:"flex", gap:6, marginBottom:10 }}>
                {venue.tags.includes("top") && <span style={{ background:"rgba(6,45,96,0.9)", color:"#fff", padding:"5px 14px", borderRadius:8, fontSize:"11px", fontWeight:700, fontFamily:"'Outfit', sans-serif" }}>ТОП</span>}
                {venue.online && <span style={{ background:"rgba(201,169,110,0.9)", color:"#fff", padding:"5px 14px", borderRadius:8, fontSize:"11px", fontWeight:700, fontFamily:"'Outfit', sans-serif" }}>ОНЛАЙН</span>}
              </div>
              <h1 style={{ margin:0, fontSize:"32px", fontWeight:800, color:"#fff", fontFamily:"'Outfit', sans-serif", letterSpacing:"-0.02em", textShadow:"0 2px 12px rgba(0,0,0,0.3)" }}>{venue.name}</h1>
              <p style={{ margin:"4px 0 0", fontSize:"14px", color:"rgba(255,255,255,0.8)", fontFamily:"'Plus Jakarta Sans', sans-serif", fontWeight:500 }}>{venue.studio}</p>
            </div>
          </div>
          {[1,2,3,4].map(i => {
            const gradients = [
              "linear-gradient(135deg, #0A4A8F, #1565C0)",
              "linear-gradient(135deg, #16213E, #1A1A2E)",
              "linear-gradient(135deg, #1B6B4A, #0B3D2E)",
              "linear-gradient(135deg, #4A148C, #1A237E)",
            ];
            return (
              <div key={i} style={{ background: gradients[i-1], display:"flex", alignItems:"center", justifyContent:"center", position:"relative", cursor:"pointer" }}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
                {i === 4 && (
                  <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.4)", display:"flex", alignItems:"center", justifyContent:"center", backdropFilter:"blur(2px)" }}>
                    <span style={{ color:"#fff", fontSize:"16px", fontWeight:700, fontFamily:"'Outfit', sans-serif" }}>+{venue.images - 4} фото</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Main Content + Sidebar */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 380px", gap:28, alignItems:"start" }}>

          {/* Left Content */}
          <div>
            {/* Tabs */}
            <div style={{ display:"flex", gap:4, marginBottom:28, background:"#F3F5F8", borderRadius:12, padding:4, width:"fit-content" }}>
              {[{k:"info",l:"Информация"},{k:"reviews",l:`Отзывы (${venue.reviewsList.length})`},{k:"location",l:"Расположение"}].map(({k,l}) => (
                <button key={k} onClick={() => setActiveTab(k)} style={{ padding:"9px 22px", borderRadius:9, border:"none", cursor:"pointer", fontSize:"13px", fontWeight:650, fontFamily:"'Outfit', sans-serif", background: activeTab === k ? "#062D60" : "transparent", color: activeTab === k ? "#fff" : "#6B7C93", transition:"all 0.25s" }}>{l}</button>
              ))}
            </div>

            {/* Info Tab */}
            {activeTab === "info" && (
              <div>
                <h2 style={{ margin:"0 0 12px", fontSize:"20px", fontWeight:700, fontFamily:"'Outfit', sans-serif", color:"#0D1B2A" }}>О площадке</h2>
                <p style={{ fontSize:"14px", lineHeight:1.75, color:"#4A5568", fontFamily:"'Plus Jakarta Sans', sans-serif", fontWeight:450, margin:"0 0 28px" }}>{venue.description}</p>

                {/* Stats Grid */}
                <div style={{ display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:12, marginBottom:32 }}>
                  {[
                    {label:"Площадь", value:`${venue.area} м²`, icon:"M3 3h18v18H3V3z"},
                    {label:"Высота", value:`${venue.height} м`, icon:"M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"},
                    {label:"Вместимость", value:`до ${venue.capacity}`, icon:"M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 7a4 4 0 100-8 4 4 0 000 8zm14 14v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"},
                    {label:"Рейтинг", value:venue.rating.toString(), icon:"M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"},
                  ].map((stat,i) => (
                    <div key={i} style={{ background:"#F8F9FB", borderRadius:14, padding:"18px 16px", border:"1px solid #ECEEF2" }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C9A96E" strokeWidth="1.8" style={{ marginBottom:10 }}><path d={stat.icon}/></svg>
                      <div style={{ fontSize:"20px", fontWeight:800, color:"#062D60", fontFamily:"'Outfit', sans-serif", letterSpacing:"-0.02em" }}>{stat.value}</div>
                      <div style={{ fontSize:"11.5px", color:"#8896A6", fontFamily:"'Plus Jakarta Sans', sans-serif", fontWeight:600, marginTop:3, textTransform:"uppercase", letterSpacing:"0.05em" }}>{stat.label}</div>
                    </div>
                  ))}
                </div>

                {/* Amenities */}
                <h2 style={{ margin:"0 0 16px", fontSize:"20px", fontWeight:700, fontFamily:"'Outfit', sans-serif", color:"#0D1B2A" }}>Удобства и оснащение</h2>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(180px, 1fr))", gap:10, marginBottom:32 }}>
                  {venue.amenities.map(a => (
                    <div key={a} style={{ display:"flex", alignItems:"center", gap:10, padding:"12px 16px", background:"#F8F9FB", borderRadius:11, border:"1px solid #ECEEF2" }}>
                      <div style={{ width:32, height:32, borderRadius:8, background:"#EFF3FA", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#062D60" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={AMENITY_ICONS[a] || "M12 2L2 7h20L12 2zM4 7v13h16V7"}/></svg>
                      </div>
                      <span style={{ fontSize:"13px", fontWeight:600, color:"#3D4F66", fontFamily:"'Plus Jakarta Sans', sans-serif" }}>{a}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === "reviews" && (
              <div>
                <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:24 }}>
                  <div style={{ background:"#062D60", borderRadius:16, padding:"20px 28px", textAlign:"center" }}>
                    <div style={{ fontSize:"36px", fontWeight:800, color:"#fff", fontFamily:"'Outfit', sans-serif" }}>{venue.rating}</div>
                    <div style={{ display:"flex", gap:3, justifyContent:"center", margin:"6px 0" }}>{[1,2,3,4,5].map(s => <svg key={s} width="14" height="14" viewBox="0 0 20 20" fill={s <= Math.round(venue.rating) ? "#C9A96E" : "rgba(255,255,255,0.3)"}><path d="M10 1.5l2.47 5.01 5.53.8-4 3.9.94 5.49L10 14.26 5.06 16.7 6 11.21l-4-3.9 5.53-.8z"/></svg>)}</div>
                    <div style={{ fontSize:"12px", color:"rgba(255,255,255,0.7)", fontFamily:"'Plus Jakarta Sans', sans-serif" }}>{venue.reviews} отзывов</div>
                  </div>
                  <div style={{ flex:1 }}>
                    {[5,4,3,2,1].map(n => {
                      const count = venue.reviewsList.filter(r => r.rating === n).length;
                      const pct = venue.reviewsList.length ? (count / venue.reviewsList.length) * 100 : 0;
                      return (
                        <div key={n} style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
                          <span style={{ fontSize:"12px", fontWeight:600, color:"#6B7C93", width:14, textAlign:"right", fontFamily:"'Plus Jakarta Sans', sans-serif" }}>{n}</span>
                          <svg width="12" height="12" viewBox="0 0 20 20" fill="#C9A96E"><path d="M10 1.5l2.47 5.01 5.53.8-4 3.9.94 5.49L10 14.26 5.06 16.7 6 11.21l-4-3.9 5.53-.8z"/></svg>
                          <div style={{ flex:1, height:6, background:"#F0F2F5", borderRadius:3, overflow:"hidden" }}>
                            <div style={{ width:`${pct}%`, height:"100%", background:"#C9A96E", borderRadius:3, transition:"width 0.5s" }}/>
                          </div>
                          <span style={{ fontSize:"11px", color:"#A8B3C0", width:20, fontFamily:"'Plus Jakarta Sans', sans-serif" }}>{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
                  {venue.reviewsList.map((r,i) => (
                    <div key={i} style={{ background:"#F8F9FB", borderRadius:14, padding:"18px 20px", border:"1px solid #ECEEF2" }}>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
                        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                          <div style={{ width:36, height:36, borderRadius:10, background:"#062D60", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:"14px", fontWeight:700, fontFamily:"'Outfit', sans-serif" }}>{r.name[0]}</div>
                          <div>
                            <div style={{ fontSize:"13.5px", fontWeight:700, color:"#1A2B45", fontFamily:"'Outfit', sans-serif" }}>{r.name}</div>
                            <div style={{ fontSize:"11px", color:"#A8B3C0", fontFamily:"'Plus Jakarta Sans', sans-serif" }}>{r.date}</div>
                          </div>
                        </div>
                        <div style={{ display:"flex", gap:2 }}>{[1,2,3,4,5].map(s => <svg key={s} width="12" height="12" viewBox="0 0 20 20" fill={s <= r.rating ? "#C9A96E" : "#E0E4EA"}><path d="M10 1.5l2.47 5.01 5.53.8-4 3.9.94 5.49L10 14.26 5.06 16.7 6 11.21l-4-3.9 5.53-.8z"/></svg>)}</div>
                      </div>
                      <p style={{ margin:0, fontSize:"13.5px", lineHeight:1.65, color:"#4A5568", fontFamily:"'Plus Jakarta Sans', sans-serif", fontWeight:450 }}>{r.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Location Tab */}
            {activeTab === "location" && (
              <div>
                <div style={{ background:"#EDF0F5", borderRadius:16, height:350, display:"flex", alignItems:"center", justifyContent:"center", position:"relative", overflow:"hidden", border:"1px solid #ECEEF2", marginBottom:20 }}>
                  <svg width="100%" height="100%" style={{ position:"absolute", inset:0, opacity:0.3 }}>
                    <defs><pattern id="lg" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M 50 0 L 0 0 0 50" fill="none" stroke="#C5CDD6" strokeWidth="0.5"/></pattern></defs>
                    <rect width="100%" height="100%" fill="url(#lg)"/>
                  </svg>
                  <div style={{ zIndex:2, textAlign:"center" }}>
                    <div style={{ width:52, height:52, borderRadius:14, background:"#062D60", margin:"0 auto 14px", display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 6px 20px rgba(6,45,96,0.25)" }}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#C9A96E" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                    </div>
                    <div style={{ fontSize:"15px", fontWeight:700, color:"#062D60", fontFamily:"'Outfit', sans-serif" }}>{venue.address}</div>
                    <div style={{ fontSize:"12px", color:"#8896A6", fontFamily:"'Plus Jakarta Sans', sans-serif", marginTop:4 }}>{venue.lat.toFixed(4)}, {venue.lng.toFixed(4)}</div>
                  </div>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                  {[{icon:"M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z", l:"Позвонить"},{icon:"M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zm16 2l-8 5-8-5", l:"Написать"},{icon:"M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z", l:"Маршрут"},{icon:"M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13", l:"Поделиться"}].map((a,i) => (
                    <button key={i} style={{ display:"flex", alignItems:"center", gap:10, padding:"14px 18px", borderRadius:12, border:"1.5px solid #E8ECF0", background:"#fff", cursor:"pointer", fontSize:"13px", fontWeight:600, color:"#3D4F66", fontFamily:"'Plus Jakarta Sans', sans-serif", transition:"all 0.2s" }} onMouseEnter={e => { e.currentTarget.style.borderColor="#062D60"; e.currentTarget.style.color="#062D60"; }} onMouseLeave={e => { e.currentTarget.style.borderColor="#E8ECF0"; e.currentTarget.style.color="#3D4F66"; }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={a.icon}/></svg>{a.l}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Similar Venues */}
            <div style={{ marginTop:40 }}>
              <h2 style={{ margin:"0 0 18px", fontSize:"20px", fontWeight:700, fontFamily:"'Outfit', sans-serif", color:"#0D1B2A" }}>Похожие площадки</h2>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:18 }}>
                {similar.map(v => <VenueCard key={v.id} venue={v} delay={0} onSelect={(id) => onNavigate("detail", id)} />)}
              </div>
            </div>
          </div>

          {/* Right Sidebar — Inquiry Card */}
          <div style={{ position:"sticky", top:84 }}>
            <div style={{ background:"#fff", borderRadius:18, border:"1px solid #ECEEF2", overflow:"hidden" }}>
              {/* Price header */}
              <div style={{ background:"#062D60", padding:"24px", position:"relative", overflow:"hidden" }}>
                <div style={{ position:"absolute", top:-30, right:-30, width:100, height:100, borderRadius:"50%", border:"1px solid rgba(255,255,255,0.08)" }}/>
                <div style={{ fontSize:"11px", color:"rgba(255,255,255,0.6)", fontFamily:"'Plus Jakarta Sans', sans-serif", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:6 }}>Стоимость от</div>
                <div style={{ display:"flex", alignItems:"baseline", gap:6 }}>
                  <span style={{ fontSize:"30px", fontWeight:800, color:"#fff", fontFamily:"'Outfit', sans-serif", letterSpacing:"-0.02em" }}>{fmt(venue.price)}</span>
                  <span style={{ fontSize:"14px", color:"rgba(255,255,255,0.6)", fontFamily:"'Plus Jakarta Sans', sans-serif" }}>сум / час</span>
                </div>
                <div style={{ display:"flex", gap:4, marginTop:12 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:4, background:"rgba(255,255,255,0.12)", borderRadius:7, padding:"4px 10px" }}>
                    <svg width="12" height="12" viewBox="0 0 20 20" fill="#C9A96E"><path d="M10 1.5l2.47 5.01 5.53.8-4 3.9.94 5.49L10 14.26 5.06 16.7 6 11.21l-4-3.9 5.53-.8z"/></svg>
                    <span style={{ fontSize:"12px", fontWeight:700, color:"#fff", fontFamily:"'Outfit', sans-serif" }}>{venue.rating}</span>
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:4, background:"rgba(255,255,255,0.12)", borderRadius:7, padding:"4px 10px" }}>
                    <span style={{ fontSize:"12px", color:"rgba(255,255,255,0.7)", fontFamily:"'Plus Jakarta Sans', sans-serif" }}>{venue.reviews} отзывов</span>
                  </div>
                </div>
              </div>

              {/* Inquiry Form */}
              <div style={{ padding:"22px" }}>
                {!inquirySent ? (
                  <>
                    <h3 style={{ margin:"0 0 16px", fontSize:"15px", fontWeight:700, color:"#0D1B2A", fontFamily:"'Outfit', sans-serif" }}>Оставить заявку</h3>
                    <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                      <input placeholder="Ваше имя" value={inquiryForm.name} onChange={e => setInquiryForm({...inquiryForm, name:e.target.value})} style={inputStyle} onFocus={e => { e.target.style.borderColor="#062D60"; e.target.style.boxShadow="0 0 0 3px rgba(6,45,96,0.05)"; }} onBlur={e => { e.target.style.borderColor="#E0E4EA"; e.target.style.boxShadow="none"; }}/>
                      <input placeholder="Телефон" value={inquiryForm.phone} onChange={e => setInquiryForm({...inquiryForm, phone:e.target.value})} style={inputStyle} onFocus={e => { e.target.style.borderColor="#062D60"; e.target.style.boxShadow="0 0 0 3px rgba(6,45,96,0.05)"; }} onBlur={e => { e.target.style.borderColor="#E0E4EA"; e.target.style.boxShadow="none"; }}/>
                      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                        <input type="date" value={inquiryForm.date} onChange={e => setInquiryForm({...inquiryForm, date:e.target.value})} style={{...inputStyle, colorScheme:"light"}} onFocus={e => { e.target.style.borderColor="#062D60"; e.target.style.boxShadow="0 0 0 3px rgba(6,45,96,0.05)"; }} onBlur={e => { e.target.style.borderColor="#E0E4EA"; e.target.style.boxShadow="none"; }}/>
                        <input placeholder="Кол-во гостей" value={inquiryForm.guests} onChange={e => setInquiryForm({...inquiryForm, guests:e.target.value})} style={inputStyle} onFocus={e => { e.target.style.borderColor="#062D60"; e.target.style.boxShadow="0 0 0 3px rgba(6,45,96,0.05)"; }} onBlur={e => { e.target.style.borderColor="#E0E4EA"; e.target.style.boxShadow="none"; }}/>
                      </div>
                      <textarea placeholder="Сообщение (необязательно)" value={inquiryForm.message} onChange={e => setInquiryForm({...inquiryForm, message:e.target.value})} rows={3} style={{...inputStyle, resize:"vertical"}} onFocus={e => { e.target.style.borderColor="#062D60"; e.target.style.boxShadow="0 0 0 3px rgba(6,45,96,0.05)"; }} onBlur={e => { e.target.style.borderColor="#E0E4EA"; e.target.style.boxShadow="none"; }}/>
                      <button onClick={() => setInquirySent(true)} style={{ width:"100%", padding:"14px", borderRadius:12, border:"none", background:"#062D60", color:"#fff", fontSize:"14px", fontWeight:700, fontFamily:"'Outfit', sans-serif", cursor:"pointer", transition:"background 0.2s", letterSpacing:"0.01em" }} onMouseEnter={e => e.target.style.background="#0A4A8F"} onMouseLeave={e => e.target.style.background="#062D60"}>
                        Отправить заявку
                      </button>
                    </div>
                    <div style={{ display:"flex", alignItems:"center", gap:8, marginTop:14, padding:"12px 14px", background:"#F8F9FB", borderRadius:10 }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#27AE60" strokeWidth="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                      <span style={{ fontSize:"12px", color:"#5A6B7F", fontFamily:"'Plus Jakarta Sans', sans-serif" }}>Ответ в течение 30 минут</span>
                    </div>
                  </>
                ) : (
                  <div style={{ textAlign:"center", padding:"20px 0" }}>
                    <div style={{ width:56, height:56, borderRadius:16, background:"#EAF5EF", margin:"0 auto 14px", display:"flex", alignItems:"center", justifyContent:"center" }}>
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#27AE60" strokeWidth="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                    </div>
                    <h3 style={{ margin:"0 0 6px", fontSize:"17px", fontWeight:700, color:"#0D1B2A", fontFamily:"'Outfit', sans-serif" }}>Заявка отправлена!</h3>
                    <p style={{ margin:0, fontSize:"13px", color:"#6B7C93", fontFamily:"'Plus Jakarta Sans', sans-serif", lineHeight:1.5 }}>Менеджер площадки свяжется с вами в ближайшее время</p>
                    <button onClick={() => { setInquirySent(false); setInquiryForm({name:"",phone:"",date:"",guests:"",message:""}); }} style={{ marginTop:16, padding:"10px 24px", borderRadius:10, border:"1.5px solid #E8ECF0", background:"#fff", fontSize:"13px", fontWeight:600, color:"#6B7C93", fontFamily:"'Plus Jakarta Sans', sans-serif", cursor:"pointer" }}>Новая заявка</button>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div style={{ display:"flex", gap:8, marginTop:12 }}>
              <button onClick={() => setLiked(!liked)} style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:7, padding:"12px", borderRadius:12, border:"1.5px solid #E8ECF0", background:"#fff", cursor:"pointer", fontSize:"13px", fontWeight:600, color: liked ? "#E74C3C" : "#6B7C93", fontFamily:"'Plus Jakarta Sans', sans-serif", transition:"all 0.2s" }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill={liked?"#E74C3C":"none"} stroke={liked?"#E74C3C":"currentColor"} strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
                {liked ? "В избранном" : "В избранное"}
              </button>
              <button style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:7, padding:"12px", borderRadius:12, border:"1.5px solid #E8ECF0", background:"#fff", cursor:"pointer", fontSize:"13px", fontWeight:600, color:"#6B7C93", fontFamily:"'Plus Jakarta Sans', sans-serif" }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13"/></svg>
                Поделиться
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   APP ROUTER
   ═══════════════════════════════════════════ */
export default function App() {
  const [page, setPage] = useState("listing");
  const [venueId, setVenueId] = useState(null);

  const navigate = (p, id) => {
    if (p === "detail" && id) { setPage("detail"); setVenueId(id); window.scrollTo(0,0); }
    else { setPage("listing"); setVenueId(null); window.scrollTo(0,0); }
  };

  return (
    <div style={{ fontFamily:"'Plus Jakarta Sans', sans-serif", background:"#F5F7FA", minHeight:"100vh" }}>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet"/>
      <Header onNavigate={navigate} currentPage={page === "listing" ? "listing" : "listing"} />
      {page === "listing" && <ListingPage onSelect={(id) => navigate("detail", id)} />}
      {page === "detail" && <DetailPage venueId={venueId} onBack={() => navigate("listing")} onNavigate={navigate} />}
    </div>
  );
}
