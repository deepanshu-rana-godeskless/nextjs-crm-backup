"use client";

import { useEffect, useState } from "react";
import { addDays, subDays } from "date-fns";
import { DateRange } from "react-day-picker";
import { authUtils } from "@/lib/auth-utils";
import { AssetsOverviewView } from "./components/views/assets-overview-view";

export default function AssetsOverviewPage() {
    const [activeTab, setActiveTab] = useState<string>("all");
    const [dateRange, setDateRange] = useState<DateRange | undefined>({
        from: subDays(new Date(), 7),
        to: addDays(new Date(), 7),
    });

    useEffect(() => {
        const token = authUtils.getToken();
        if (!token) return;
        // Future: Call assets overview APIs here
    }, []);

    const handleDateChange = (from: string, to: string) => {
        setDateRange({
            from: new Date(from),
            to: new Date(to),
        });
    };

    return (
        <div className="flex flex-col gap-2 w-full max-w-full">
            <AssetsOverviewView
                activeTab={activeTab}
                onTabChange={setActiveTab}
                dateRange={dateRange}
                onDateChange={handleDateChange}
            />
        </div>
    );
}