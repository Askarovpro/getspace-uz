"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Inbox,
  MapPinned,
  FolderKanban,
  Sparkles,
  CalendarRange,
  Megaphone,
  Star,
  Menu,
  LogOut,
  ArrowLeft,
} from "lucide-react";

const NAV = [
  { label: "Boshqaruv paneli", href: "/admin", icon: BarChart3 },
  { label: "So'rovlar", href: "/admin/inquiries", icon: Inbox },
  { label: "Joylar", href: "/admin/venues", icon: MapPinned },
  { label: "Sharhlar", href: "/admin/reviews", icon: Star },
  { label: "Kategoriyalar", href: "/admin/categories", icon: FolderKanban },
  { label: "Tadbirlar", href: "/admin/events", icon: CalendarRange },
  { label: "Qulayliklar", href: "/admin/amenities", icon: Sparkles },
  { label: "Reklama", href: "/admin/ads", icon: Megaphone },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  if (pathname === "/admin/login") {
    return children;
  }

  const handleLogout = async () => {
    setIsLoggingOut(true);
    setSidebarOpen(false);

    try {
      await fetch("/api/admin/session/logout", {
        method: "POST",
      });
    } finally {
      router.replace("/admin/login");
      router.refresh();
      setIsLoggingOut(false);
    }
  };

  const navContent = (
    <>
      {/* Logo */}
      <div className="px-5 h-16 flex items-center border-b border-navy-light/20 shrink-0">
        <Link href="/admin" className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50 rounded-lg">
          <span className="text-h3 font-outfit font-bold text-white tracking-tight">getspace</span>
          <span className="text-micro font-outfit font-bold text-gold/90 bg-gold/15 rounded-md px-2 py-0.5 uppercase tracking-wider">Admin</span>
        </Link>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map(({ label, href, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setSidebarOpen(false)}
              className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-body-sm font-jakarta transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50 ${
                active
                  ? "bg-white/[0.14] text-white font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                  : "text-white/50 hover:bg-white/[0.07] hover:text-white/85"
              }`}
            >
              {active && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-gold" />
              )}
              <div className={`flex items-center justify-center w-8 h-8 rounded-lg transition-colors ${
                active ? "bg-gold/15 text-gold" : "group-hover:bg-white/[0.06]"
              }`}>
                <Icon size={17} strokeWidth={active ? 2.2 : 1.7} />
              </div>
              <span className="flex-1">{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-navy-light/20 shrink-0 space-y-1">
        <Link
          href="/uz"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-body-sm font-jakarta text-white/45 hover:bg-white/[0.07] hover:text-white/75 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50"
        >
          <ArrowLeft size={17} strokeWidth={1.7} />
          <span>Saytga o'tish</span>
        </Link>
        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-body-sm font-jakarta text-white/45 hover:bg-white/[0.07] hover:text-white/75 transition-colors border-none bg-transparent cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50"
        >
          <LogOut size={17} strokeWidth={1.7} />
          <span>{isLoggingOut ? "Chiqilmoqda..." : "Chiqish"}</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#F5F6F8] flex">
      {/* ═══ DESKTOP SIDEBAR ═══ */}
      <aside className="hidden md:flex w-[250px] bg-navy-dark flex-col shrink-0 fixed inset-y-0 left-0 z-30">
        {navContent}
      </aside>

      {/* ═══ MOBILE SIDEBAR OVERLAY ═══ */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-[200] md:hidden">
          <div className="absolute inset-0 bg-black/40 animate-fadeIn" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute top-0 left-0 bottom-0 w-[270px] bg-navy-dark flex flex-col animate-slideInLeft">
            {navContent}
          </aside>
        </div>
      )}

      {/* ═══ MAIN AREA ═══ */}
      <div className="flex-1 md:ml-[250px] flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-line-dark h-14 flex items-center px-4 md:px-6 shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center text-txt-muted hover:bg-surface-light transition-colors mr-3 border-none bg-transparent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/30"
          >
            <Menu size={20} />
          </button>

          <h1 className="text-h4 font-outfit text-txt-primary m-0">
            {NAV.find((n) => isActive(n.href))?.label || "Admin"}
          </h1>

          <div className="ml-auto flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-navy/10 flex items-center justify-center text-navy text-caption font-bold font-outfit">
              A
            </div>
            <span className="hidden sm:block text-body-sm text-txt-muted font-jakarta">Admin</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
