import Link from "next/link";
import { redirect } from "next/navigation";
import { Pagination } from "@/components/Pagination";
import { ProductCard } from "@/components/ProductCard";
import {
  getPageCount,
  getPageHref,
  getPageNumber,
  PAGE_SIZE,
} from "@/lib/pagination";
import { supabase } from "@/lib/supabase";
import type { Category, Product } from "@/lib/types";

export const revalidate = 60;

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{
    [key: string]: string | string[] | undefined;
  }>;
}) {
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

  const { page: pageParam } = await searchParams;
  const page = getPageNumber(pageParam);
  const firstProduct = (page - 1) * PAGE_SIZE;

  const [
    { data: categoryData, error: categoryError },
    {
      data: productData,
      error: productError,
      count: productCount,
    },
  ] = await Promise.all([
    supabase.from("categories").select("id, name, slug").order("name"),
    supabase
      .from("products")
      .select("*", { count: "exact" })
      .eq("active", true)
      .order("created_at", { ascending: false })
      .range(firstProduct, firstProduct + PAGE_SIZE - 1),
  ]);

  if (categoryError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800">
        Error al cargar categorías: {categoryError.message}
      </div>
    );
  }

  if (productError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800">
        Error al cargar productos: {productError.message}
      </div>
    );
  }

  const totalProducts = productCount ?? 0;
  const totalPages = getPageCount(totalProducts);

  if (page > Math.max(totalPages, 1)) {
    redirect(getPageHref("/", Math.max(totalPages, 1)));
  }

  const categories = (categoryData ?? []) as Category[];
  const products = (productData ?? []) as Product[];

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
          {totalProducts}{" "}
          {totalProducts === 1 ? "producto" : "productos"}
        </span>
      </div>

      {categories.length > 0 && (
        <nav
          aria-label="Categorías"
          className="mb-6 flex flex-wrap gap-2"
        >
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/categoria/${category.slug}`}
              className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-brand-600 hover:text-brand-700"
            >
              {category.name}
            </Link>
          ))}
        </nav>
      )}

      {totalProducts === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-600">
          Todavía no hay productos activos cargados en Supabase.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <Pagination
            basePath="/"
            currentPage={page}
            totalItems={totalProducts}
            totalPages={totalPages}
          />
        </>
      )}
    </div>
  );
}
