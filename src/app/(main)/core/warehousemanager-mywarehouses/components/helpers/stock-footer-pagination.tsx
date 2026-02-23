import { Button } from "@/components/ui/button";

interface Props {
    page: number;
    totalPages: number;
    loading: boolean;
    onChange: (p: number) => void;
}

export const StockFooterPagination = ({
    page,
    totalPages,
    loading,
    onChange,
}: Props) => {
    return (
        <div className="flex justify-center items-center gap-2 px-6 py-1 bg-background">
            <Button
                variant="outline"
                size="sm"
                onClick={() => onChange(page - 1)}
                disabled={page === 1 || loading}
            >
                Previous
            </Button>

            <span className="text-sm">
                Page {page} of {totalPages}
            </span>

            <Button
                variant="outline"
                size="sm"
                onClick={() => onChange(page + 1)}
                disabled={page === totalPages || loading}
            >
                Next
            </Button>
        </div>
    );
};