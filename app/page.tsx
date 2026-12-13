import { ProductCard } from "@/components/ProductCard";
import { supabase } from "@/lib/supabase";
import type { Product } from "@/lib/types";

export const revalidate = 60;

export default async function HomePage() {
  if (!supabase) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
        <h1 className="text-xl font-bold text-amber-900">
          Falta configurar Supabase
        </h1>
        <p className="mt-2 text-amber-800">
          Copiá <code>.env.example</code> a <code>.env.local</code> y completá
          las variables de Supabase para ver el catálogo.
        </p>
      </div>
    );
  }

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800">
        Error al cargar productos: {error.message}
      </div>
    );
  }

  const products = (data ?? []) as Product[];

  return (
    <div>
      <section className="mb-8 rounded-3xl bg-slate-900 px-6 py-10 text-white sm:px-10">
        <p className="text-sm font-medium text-brand-100">Nueva colección</p>
        <h1 className="mt-2 max-w-xl text-3xl font-bold sm:text-4xl">
          Accesorios, artículos para el hogar y más. Todo lo que necesitás para tu vida cotidiana, en un solo lugar.
        </h1>
        <p className="mt-3 max-w-lg text-slate-300">
          Los mejores precios del mercado. Envíos a todo el país.
        </p>
      </section>

      <div className="mb-5 flex items-end justify-between">
        <h2 className="text-2xl font-bold">Catálogo</h2>
        <span className="text-sm text-slate-500">
          {products.length} productos
        </span>
      </div>

      {products.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-600">
          Todavía no hay productos cargados. Ejecutá el SQL de ejemplo o agregá
          productos desde Supabase.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
