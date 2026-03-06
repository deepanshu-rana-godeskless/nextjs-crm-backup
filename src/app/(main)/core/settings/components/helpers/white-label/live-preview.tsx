import { Card, CardContent, CardHeader } from "@/components/ui/card"

export default function LivePreview() {
    return (
        <Card className="h-fit">
            <CardHeader className="text-sm font-medium">
                Live Preview
            </CardHeader>

            <CardContent>
                <div className="rounded-lg border overflow-hidden">
                    <div className="bg-slate-900 text-white px-4 py-3">
                        Acme Inc
                    </div>

                    <div className="p-4 space-y-3">
                        <p className="font-semibold">Build better products, faster</p>

                        <div className="grid grid-cols-2 gap-2">
                            <PreviewButton label="Dashboard" />
                            <PreviewButton label="Analytics" />
                            <PreviewButton label="Users" />
                            <PreviewButton label="Settings" />
                        </div>

                        <button className="w-full bg-slate-900 text-white py-2 rounded">
                            Get Started
                        </button>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

function PreviewButton({ label }: { label: string }) {
    return (
        <div className="border rounded-lg px-3 py-2 text-sm text-center">
            {label}
        </div>
    )
}