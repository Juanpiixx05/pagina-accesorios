"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";

export function Header() {
  const { count } = useCart();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold text-slate-900">
          Accesorios<span className="text-brand-600">Celular</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/" className="text-slate-600 hover:text-slate-900">
            Catálogo
          </Link>
          <Link
            href="/carrito"
            className="rounded-full bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700"
          >
            Carrito ({count})
          </Link>
        </nav>
      </div>
    </header>
  );
}
