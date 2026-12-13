import Link from "next/link";
import { notFound, redirect } from "next/navigation";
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

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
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

  const [{ slug }, { page: pageParam }] = await Promise.all([
    params,
    searchParams,
  ]);
  const page = getPageNumber(pageParam);

  const { data: categoryData, error: categoryError } = await supabase
    .from("categories")
    .select("id, name, slug")
    .eq("slug", slug)
    .maybeSingle();

  if (categoryError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800">
        Error al cargar categoría: {categoryError.message}
      </div>
    );
  }

  if (!categoryData) notFound();

  const category = categoryData as Category;
  const firstProduct = (page - 1) * PAGE_SIZE;
  const {
    data: productData,
    error: productError,
    count: productCount,
  } = await supabase
    .from("products")
    .select("*", { count: "exact" })
    .eq("active", true)
    .eq("category_id", category.id)
    .order("created_at", { ascending: false })
    .range(firstProduct, firstProduct + PAGE_SIZE - 1);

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
    redirect(
      getPageHref(`/categoria/${category.slug}`, Math.max(totalPages, 1))
    );
  }

  const products = (productData ?? []) as Product[];

  return (
    <div>
      <Link
        href="/"
        className="mb-6 inline-block text-sm font-medium text-brand-700 hover:underline"
      >
        ← Volver al catálogo
      </Link>

      <div className="mb-6 flex items-end justify-between">
        <h1 className="text-2xl font-bold">{category.name}</h1>
        <span className="text-sm text-slate-500">
          {totalProducts} {totalProducts === 1 ? "producto" : "productos"}
        </span>
      </div>

      {totalProducts === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-600">
          Todavía no hay productos activos en esta categoría.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <Pagination
            basePath={`/categoria/${category.slug}`}
            currentPage={page}
            totalItems={totalProducts}
            totalPages={totalPages}
          />
        </>
      )}
    </div>
  );
}
