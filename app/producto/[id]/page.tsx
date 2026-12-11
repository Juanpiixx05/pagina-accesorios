import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/AddToCartButton";
import { supabase } from "@/lib/supabase";
import type { Product } from "@/lib/types";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!supabase) notFound();

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .eq("active", true)
    .single();

  if (error || !data) notFound();

  const product = data as Product;

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
        <div className="aspect-square bg-slate-100">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-slate-400">
              Sin imagen
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col justify-center">
        <Link href="/" className="mb-4 text-sm text-brand-600 hover:underline">
          ← Volver al catálogo
        </Link>
        <h1 className="text-3xl font-bold">{product.name}</h1>
        <p className="mt-3 text-3xl font-bold text-slate-900">
          ${Number(product.price).toLocaleString("es-AR")}
        </p>
        <p className="mt-4 text-slate-600">
          {product.description || "Sin descripción."}
        </p>
        <p className="mt-4 text-sm text-slate-500">
          Stock disponible: {product.stock}
        </p>
        <div className="mt-6 max-w-xs">
          <AddToCartButton product={product} />
        </div>
      </div>
    </div>
  );
}
