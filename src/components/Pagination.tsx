"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

type Props = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  maxAllowedPage?: number;
};

export function Pagination({ currentPage, totalPages, onPageChange, maxAllowedPage = totalPages }: Props) {
  if (totalPages <= 1) return null;

  const getPages = () => {
    let start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, start + 4);
    start = Math.max(1, end - 4);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  };

  const pages = getPages();
  const canPrev = currentPage > 1;
  const canNext = currentPage < totalPages && currentPage + 1 <= maxAllowedPage;

  return (
    <nav aria-label="Pagination" className="gt-pagination">
      {currentPage > 3 && (
        <button onClick={() => onPageChange(1)} className="gt-page-btn" aria-label="Go to first page">
          First
        </button>
      )}

      <button
        onClick={() => canPrev && onPageChange(currentPage - 1)}
        disabled={!canPrev}
        className="gt-page-btn"
        aria-label="Previous page"
      >
        <ChevronLeft size={14} aria-hidden="true" />
        Prev
      </button>

      {pages.map(page => {
        const isActive = page === currentPage;
        const isDisabled = page > maxAllowedPage;
        return (
          <button
            key={page}
            disabled={isDisabled}
            onClick={() => onPageChange(page)}
            className="gt-page-btn"
            aria-current={isActive ? "page" : undefined}
            aria-label={`Page ${page}${isDisabled ? " (unlock by fetching previous pages first)" : ""}`}
            title={isDisabled ? "GitHub search is cursor-based. Visit the pages before this one first." : undefined}
          >
            {page}
          </button>
        );
      })}

      <button
        onClick={() => canNext && onPageChange(currentPage + 1)}
        disabled={!canNext}
        className="gt-page-btn"
        aria-label="Next page"
      >
        Next
        <ChevronRight size={14} aria-hidden="true" />
      </button>
    </nav>
  );
}
