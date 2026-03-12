"use client";

import { useState, useEffect } from "react";
import { getInventoryStockList } from "../../services";
import { authUtils } from "@/lib/auth-utils";
import { InventoryDistributionColumn } from "../helpers/inventory-distribution-columns";
import { InventoryDistributionTable } from "../helpers/inventory-distribution-table";

export function DistributionInventoryView() {
    const [page, setPage] = useState(1);
    const [data, setData] = useState<any[]>([]);
    const [total, setTotal] = useState(0);
    const [shimmering, setShimmering] = useState(false);
    const token = authUtils.getToken() || "";
    useEffect(() => {
        async function load() {
            setShimmering(true);
            const res = await getInventoryStockList(token, page);
            const list = res.data?.[0].results ?? [];
            setData(list);
            setTotal(list?.length ?? 0);
            setShimmering(false);
        }
        load();
    }, [page, token]);

    const columns = InventoryDistributionColumn;

    return (
        <div className="flex flex-col space-y-6">
            <div className="" >
                <div className="" />
                <InventoryDistributionTable
                    columns={columns}
                    data={data}
                    page={page}
                    pageSize={10}
                    total={data.length}
                    onPageChange={setPage}
                    loading={shimmering}
                />
            </div>
        </div>
    );
}

