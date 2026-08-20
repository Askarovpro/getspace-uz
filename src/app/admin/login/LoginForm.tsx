"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";

interface LoginFormProps {
  nextPath: string;
}

export default function LoginForm({ nextPath }: LoginFormProps) {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/session/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Kirish amalga oshmadi.");
        return;
      }

      router.replace(nextPath);
      router.refresh();
    } catch {
      setError("Kirish amalga oshmadi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-[420px] bg-white rounded-[28px] border border-line-dark shadow-[0_24px_64px_rgba(6,45,96,0.12)] p-6 sm:p-8">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-navy/[0.06] px-3 py-1.5 text-caption font-semibold text-navy font-jakarta mb-4">
            <LockKeyhole size={14} />
            Admin kirish
          </div>
          <h1 className="m-0 text-h2 font-outfit text-txt-primary">Admin panelga kirish</h1>
          <p className="m-0 mt-2 text-body-sm text-txt-placeholder font-jakarta">
            Bazani sozlashda yaratilgan admin login ma'lumotlaridan foydalaning.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">
              Email
            </label>
            <div className="relative">
              <Mail
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-txt-placeholder"
              />
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@getspace.uz"
                autoComplete="email"
                className="w-full h-12 pl-10 pr-4 rounded-xl border-[1.5px] border-line-dark bg-white text-body-sm font-jakarta text-txt-primary outline-none focus:border-navy focus:ring-2 focus:ring-navy/10 transition-all placeholder:text-txt-placeholder/50"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-caption font-semibold text-txt-muted font-jakarta mb-1.5 block">
              Parol
            </label>
            <div className="relative">
              <LockKeyhole
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-txt-placeholder"
              />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Parolni kiriting"
                autoComplete="current-password"
                className="w-full h-12 pl-10 pr-11 rounded-xl border-[1.5px] border-line-dark bg-white text-body-sm font-jakarta text-txt-primary outline-none focus:border-navy focus:ring-2 focus:ring-navy/10 transition-all placeholder:text-txt-placeholder/50"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-txt-placeholder hover:text-txt-muted transition-colors border-none bg-transparent cursor-pointer p-0.5"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-body-sm text-danger font-jakarta" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-12 rounded-xl bg-navy text-white text-body-sm font-bold font-outfit border-none cursor-pointer hover:bg-navy-light transition-colors disabled:opacity-50 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/30 focus-visible:ring-offset-2"
          >
            {isSubmitting ? "Kirilmoqda..." : "Kirish"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-line-dark text-caption text-txt-placeholder font-jakarta">
          <Link href="/uz" className="text-navy hover:text-navy-light transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/30 rounded">
            Saytga qaytish
          </Link>
        </div>
      </div>
    </div>
  );
}
