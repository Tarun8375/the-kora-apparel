import type { ReactNode } from "react";

export function PageHeader({ title, description }: { title: string; description?: string }) {
  return <header><h1>{title}</h1>{description && <p className="admin-intro">{description}</p>}</header>;
}

export function Statistic({ label, value }: { label: string; value: number | string }) {
  return <div><dt>{label}</dt><dd>{value}</dd></div>;
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="admin-empty">{children}</p>;
}

export function Pagination({ page, hasNext, onPageChange }: { page: number; hasNext: boolean; onPageChange: (page: number) => void }) {
  return <div className="media-pagination"><button type="button" onClick={() => onPageChange(page - 1)} disabled={page <= 1}>Previous</button><span>Page {page}</span><button type="button" onClick={() => onPageChange(page + 1)} disabled={!hasNext}>Next</button></div>;
}
