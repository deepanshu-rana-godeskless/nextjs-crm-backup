import { Skeleton } from "@/components/ui/skeleton"

export function AdminSkeleton() {
    return (
        <>
            {/* Company Identity */}
            <div className="rounded-xl border p-6 space-y-6">
                {/* Title */}
                <div className="space-y-2">
                    <Skeleton className="h-5 w-40" />
                    <Skeleton className="h-4 w-72" />
                </div>

                {/* Input Section */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-10 w-full rounded-md" />
                        <Skeleton className="h-3 w-40" />
                    </div>
                </div>
            </div>

            {/* Admin Section */}
            <div className="rounded-xl border p-6 space-y-6 mt-6">
                {/* Title */}
                <div className="space-y-2">
                    <Skeleton className="h-5 w-24" />
                    <Skeleton className="h-4 w-96" />
                </div>

                {/* Logo Uploaders */}
                <div className="grid gap-6">
                    {[1, 2, 3].map((_, i) => (
                        <div key={i} className="space-y-3">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-48" />
                            <Skeleton className="h-28 w-full rounded-md" />
                        </div>
                    ))}
                </div>
            </div>

            {/* Save Button */}
            <div className="text-right mt-6">
                <Skeleton className="h-10 w-28 inline-block rounded-md" />
            </div>
        </>
    )
}