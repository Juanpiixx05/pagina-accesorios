import Link from "next/link";
import type { Product } from "@/lib/types";
import { AddToCartButton } from "@/components/AddToCartButton";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <Link href={`/producto/${product.id}`} className="block">
        <div className="aspect-square bg-slate-100">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">
              Sin imagen
            </div>
          )}
        </div>
      </Link>
      <div className="space-y-3 p-4">
        <div>
          <Link
            href={`/producto/${product.id}`}
            className="font-semibold text-slate-900 hover:text-brand-600"
          >
            {product.name}
          </Link>
          <p className="mt-1 text-lg font-bold text-slate-900">
            ${Number(product.price).toLocaleString("es-AR")}
          </p>
        </div>
        <AddToCartButton product={product} />
      </div>
    </article>
  );
}
