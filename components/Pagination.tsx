import Link from "next/link";
import {
  getPageHref,
  PAGE_SIZE,
} from "@/lib/pagination";

type PaginationProps = {
  basePath: string;
  currentPage: number;
  totalItems: number;
  totalPages: number;
};

export function Pagination({
  basePath,
  currentPage,
  totalItems,
  totalPages,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const firstItem = (currentPage - 1) * PAGE_SIZE + 1;
  const lastItem = Math.min(currentPage * PAGE_SIZE, totalItems);
  const linkClassName =
    "rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100";
  const disabledClassName =
    "rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-400";

  return (
    <nav
      aria-label="Paginación de productos"
      className="mt-8 flex flex-wrap items-center justify-between gap-4"
    >
      <p className="text-sm text-slate-500">
        Mostrando {firstItem}–{lastItem} de {totalItems} productos
      </p>
      <div className="flex items-center gap-3">
        {currentPage > 1 ? (
          <Link
            href={getPageHref(basePath, currentPage - 1)}
            className={linkClassName}
          >
            Anterior
          </Link>
        ) : (
          <span aria-disabled="true" className={disabledClassName}>
            Anterior
          </span>
        )}
        <span className="text-sm text-slate-600">
          Página {currentPage} de {totalPages}
        </span>
        {currentPage < totalPages ? (
          <Link
            href={getPageHref(basePath, currentPage + 1)}
            className={linkClassName}
          >
            Siguiente
          </Link>
        ) : (
          <span aria-disabled="true" className={disabledClassName}>
            Siguiente
          </span>
        )}
      </div>
    </nav>
  );
}
