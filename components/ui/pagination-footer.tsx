"use client";

import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PaginationFooterProps {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsOnPage: number;
    onPageChange: (page: number) => void;
    itemLabel?: string; // e.g., "aanmeldingen", "intakes"
}

export function PaginationFooter({
    currentPage,
    totalPages,
    totalItems,
    itemsOnPage,
    onPageChange,
    itemLabel = "items",
}: PaginationFooterProps) {
    if (itemsOnPage === 0) return null;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-800"
        >
            <div className="text-sm text-slate-600 dark:text-slate-400">
                Toon {itemsOnPage} van {totalItems} {itemLabel}
                {totalPages > 1 && ` (Pagina ${currentPage} van ${totalPages})`}
            </div>
            {totalPages > 1 && (
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onPageChange(currentPage - 1)}
                        disabled={currentPage <= 1}
                        className="border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white disabled:opacity-50 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                        <ChevronLeft className="h-4 w-4" />
                        Vorige
                    </Button>
                    <div className="flex items-center gap-1">
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                            let pageNum: number;
                            if (totalPages <= 5) {
                                pageNum = i + 1;
                            } else if (currentPage <= 3) {
                                pageNum = i + 1;
                            } else if (currentPage >= totalPages - 2) {
                                pageNum = totalPages - 4 + i;
                            } else {
                                pageNum = currentPage - 2 + i;
                            }
                            return (
                                <Button
                                    key={pageNum}
                                    variant={currentPage === pageNum ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => onPageChange(pageNum)}
                                    className={currentPage === pageNum
                                        ? "bg-purple-600 hover:bg-purple-700 text-white"
                                        : "border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                                    }
                                >
                                    {pageNum}
                                </Button>
                            );
                        })}
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onPageChange(currentPage + 1)}
                        disabled={currentPage >= totalPages}
                        className="border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white disabled:opacity-50 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                        Volgende
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            )}
        </motion.div>
    );
}
