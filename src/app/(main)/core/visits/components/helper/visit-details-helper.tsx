    function viewVisitDescription(description: string) {
        const plainText = getPlainTextFromHtml(description);
        const isLong = plainText.length > 60;
        const previewText = isLong
            ? plainText.slice(0, 60)
            : plainText;

        return (
            <>
                {description && (
                    <div className="text-xs flex items-start gap-1">
                        <b>Description:</b>

                        {/* Preview text ONLY */}
                        <span className="max-w-[450px] inline-block">
                            {previewText}
                        </span>

                        {/* Show more only if >100 chars */}
                        {isLong && (
                            <Popover>
                                <PopoverTrigger asChild>
                                    <button className="text-primary underline ml-1">
                                        show more
                                    </button>
                                </PopoverTrigger>

                                <PopoverContent
                                    className="w-[400px] max-h-[300px] overflow-y-auto text-sm"
                                    side="bottom"
                                    align="start"
                                >
                                    {/* FULL HTML HERE */}
                                    <div
                                        className="prose prose-sm max-w-none"
                                        dangerouslySetInnerHTML={{
                                            __html: description,
                                        }}
                                    />
                                </PopoverContent>
                            </Popover>

                        )}
                    </div>)}
            </>
        );
    }


    function viewAssociateAssets(assets: any[]) {
        return (
            (
                <div className="text-xs">
                    <b>Associated Assets:</b>

                    <Dialog>
                        <DialogTrigger asChild>
                            <button className="ml-1 text-primary underline hover:no-underline">
                                click here
                            </button>
                        </DialogTrigger>

                        <DialogContent className="sm:max-w-3xl w-full max-h-[85vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle>Associated Assets</DialogTitle>
                            </DialogHeader>

                            {/* Table */}
                            <div className="border rounded-md overflow-x-auto">
                                <table className="w-full table-fixed text-sm">
                                    <thead className="bg-muted">
                                        <tr>
                                            <th className="p-3 text-left">Name</th>
                                            <th className="p-3 text-left">Serial No.</th>
                                            <th className="p-3 w-[20%] text-left">Asset Type</th>
                                            <th className="p-3 w-[20%] text-left hidden md:table-cell">
                                                Parent Asset Type
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {assets.map((asset: any) => (
                                            <tr key={asset.id} className="border-t">

                                                {/* Name */}
                                                <td className="p-3 align-top">
                                                    <div className="flex flex-col gap-1">
                                                        {/* <span className="text-xs text-muted-foreground">Name</span> */}
                                                        <span className="break-words whitespace-normal">
                                                            {asset.name}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* Serial No */}
                                                <td className="p-3 align-top">
                                                    <div className="flex flex-col gap-1">
                                                        {/* <span className="text-xs text-muted-foreground">Serial No.</span> */}
                                                        <span className="break-words">
                                                            {asset.serial_no}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* Asset Type */}
                                                <td className="p-3 align-top">
                                                    <div className="flex flex-col gap-1">
                                                        {/* <span className="text-xs text-muted-foreground">Asset Type</span> */}
                                                        <span>{asset.inv_type}</span>
                                                    </div>
                                                </td>

                                                {/* Parent Asset Type */}
                                                <td className="p-3 align-top hidden md:table-cell">
                                                    <div className="flex flex-col gap-1">
                                                        {/* <span className="text-xs text-muted-foreground">
                                                                                            Parent Asset Type
                                                                                        </span> */}
                                                        <span>{asset.parent_inv_type}</span>
                                                    </div>
                                                </td>

                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                        </DialogContent>
                    </Dialog>
                </div>
            )
        );
    }
    function viewPreferredUsers(visit: any) {
        console.log("visit in preferred users:", visit);
        const visitId = visit.id;
        return (
            (
                <div className="text-xs">
                    <b>Preferred User:</b>

                    <Dialog>
                        <DialogTrigger asChild>
                            <button className="ml-1 text-primary underline hover:no-underline"
                                onClick={() => handleViewPreferredUsers(visitId)}>
                                click here
                            </button>
                        </DialogTrigger>

                        <DialogContent className="sm:max-w-3xl w-full max-h-[85vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle>Preferred User</DialogTitle>
                            </DialogHeader>

                            {/* Table */}
                            <div className="border rounded-md overflow-x-auto">
                                <table className="w-full table-fixed text-sm">
                                    <thead className="bg-muted">
                                        <tr>
                                            <th className="p-3 w-[20%] text-left">No.</th>
                                            <th className="p-3 text-left">Name</th>
                                            <th className="p-3 text-left">Email</th>

                                        </tr>
                                    </thead>

                                    <tbody>
                                        {preferredUsers.length > 0 ? (preferredUsers.map((user: any, index) => (
                                            <tr key={user.id} className="border-t">
                                                <td className="p-3 align-top">
                                                    <div className="flex flex-col gap-1">
                                                        <span>{index + 1}</span>
                                                    </div>
                                                </td>
                                                <td className="p-3 align-top">
                                                    <div className="flex flex-col gap-1">
                                                        <span className="break-words whitespace-normal">
                                                            {user.user.full_name ?? visit.assigned_user?.full_name}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="p-3 align-top">
                                                    <div className="flex flex-col gap-1">
                                                        <span className="break-words">
                                                            {user.user.email ?? visit.assigned_user?.email}
                                                        </span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))) : visit ? (
                                            <tr key={visit.id} className="border-t">
                                                <td className="p-3 align-top">
                                                    <div className="flex flex-col gap-1">
                                                        <span>1</span>
                                                    </div>
                                                </td>
                                                <td className="p-3 align-top">
                                                    <div className="flex flex-col gap-1">
                                                        <span className="break-words whitespace-normal">
                                                            {visit.assigned_user?.full_name}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="p-3 align-top">
                                                    <div className="flex flex-col gap-1">
                                                        <span className="break-words">
                                                            {visit.assigned_user?.email}
                                                        </span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : null}

                                    </tbody>
                                </table>
                            </div>

                        </DialogContent>
                    </Dialog>
                </div>
            )
        );
    }

    function viewActivities(visit: VisitItem) {
        const visitID = visit?.id;
        return (
            (
                <div className="text-xs">
                    <b> Activities:</b>

                    <Dialog>
                        <DialogTrigger asChild>
                            <button className="ml-1 text-primary underline hover:no-underline" onClick={() => handleViewActivities(visitID)}>
                                click here
                            </button>
                        </DialogTrigger>

                        <DialogContent className="sm:max-w-xl w-full max-h-[85vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle>Activities</DialogTitle>
                            </DialogHeader>

                            {viewActivityDetails()}
                        </DialogContent>
                    </Dialog>
                </div>
            )
        );
    }
    function viewActivityDetails() {
        const timelineItems = viewActivity.map((c: any) => ({
            title: <span className="text-foreground">{formatToIST(c.date) || "-"}</span>,
            content: (
                <div className="text-md md:text-sm leading-relaxed">
                    <div
                        className="text-foreground"
                        dangerouslySetInnerHTML={{ __html: c.visit_comments }}
                    />
                    {c.attachment?.attachment && (

                        (c.attachment?.asset_type && c.attachment?.asset_type == 1) ? (
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button variant="outline" size="sm">
                                        View Attachment
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent
                                    side="right"
                                    align="center"
                                    className="w-64 p-2"
                                >
                                    <img
                                        src={c.attachment.attachment}
                                        alt="Attachment preview"
                                        className="w-full h-auto rounded-md border object-contain"
                                    />
                                    {/* </a> */}
                                </PopoverContent>

                            </Popover>
                        ) : <Button variant="outline" size="sm" className="mt-2 w-fit">
                            <a href={c.attachment.attachment} target="_blank" rel="noopener noreferrer">
                                View Attachment
                            </a>
                        </Button>
                    )}
                </div>
            ),

        }));

        const sharedProps = {
            items: timelineItems,
        };

        return (
            <div className="h-auto overflow-auto pr-4  custom-scroll">  {/* 👈 ENABLE SCROLL HERE */}
                <Flex vertical gap="middle">
                    <Typography.Title level={5} style={{ margin: 0 }} />
                    <Timeline
                        {...sharedProps}
                        titleSpan={crmType === "GoDeskless" ? "50%" : "25%"}
                        styles={styles}
                        variant="filled"
                    />
                </Flex>
            </div>
        );
    }