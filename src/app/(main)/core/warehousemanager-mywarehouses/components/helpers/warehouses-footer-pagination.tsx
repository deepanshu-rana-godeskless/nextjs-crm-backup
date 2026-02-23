"use client";

import * as React from "react";
import { ChevronRight, ChevronsRight, ChevronLeft, ChevronsLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface WarehousesFooterPaginationProps {
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    onPageChange?: (page: number) => void;
}

export function WarehousesFooterPagination({
    currentPage,
    totalPages,
    totalCount,
    pageSize,
    onPageChange,
}: WarehousesFooterPaginationProps) {
    const goToPage = (page: number) => {
        if (!onPageChange) return;
        onPageChange(Math.max(1, Math.min(page, totalPages)));
    };

    const handleFirstPage = () => goToPage(1);
    const handleLastPage = () => goToPage(totalPages);
    const handlePreviousPage = () => goToPage(currentPage - 1);
    const handleNextPage = () => goToPage(currentPage + 1);

    const { startItem, endItem } = React.useMemo(() => {
        if (totalCount === 0) return { startItem: 0, endItem: 0 };
        return {
            startItem: (currentPage - 1) * pageSize + 1,
            endItem: Math.min(currentPage * pageSize, totalCount),
        };
    }, [currentPage, pageSize, totalCount]);

    const isFirstPage = currentPage <= 1;
    const isLastPage = currentPage >= totalPages || totalPages === 0;

    return (
        <div className="flex items-center justify-between px-2 mt-4">
            {/* Showing Data Range */}
            <p className="flex-1 text-sm text-muted-foreground">
                {totalCount === 0 ? (
                    "No warehouses found"
                ) : (
                    <>Showing {startItem.toLocaleString()}–{endItem.toLocaleString()} of {totalCount.toLocaleString()} warehouses</>
                )}
            </p>

            {/* Pagination Controls */}
            <div className="flex items-center space-x-6 lg:space-x-8">
                <span className="flex w-[120px] items-center justify-center text-sm font-medium">
                    Page {currentPage.toLocaleString()} of {totalPages.toLocaleString()}
                </span>

                <div className="flex items-center space-x-2">
                    <Button
                        variant="outline"
                        size="icon"
                        disabled={isFirstPage}
                        onClick={handleFirstPage}
                        className="hidden h-8 w-8 lg:flex"
                    >
                        <ChevronsLeft className="h-4 w-4" />
                    </Button>

                    <Button
                        variant="outline"
                        size="icon"
                        disabled={isFirstPage}
                        onClick={handlePreviousPage}
                        className="h-8 w-8"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>

                    <Button
                        variant="outline"
                        size="icon"
                        disabled={isLastPage}
                        onClick={handleNextPage}
                        className="h-8 w-8"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>

                    <Button
                        variant="outline"
                        size="icon"
                        disabled={isLastPage}
                        onClick={handleLastPage}
                        className="hidden h-8 w-8 lg:flex"
                    >
                        <ChevronsRight className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </div>
    );
}