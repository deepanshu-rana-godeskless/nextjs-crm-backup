import { useEffect, useState } from 'react';
import {  Flex, Timeline, TimelineProps, Typography,Button as TimeLineButton  } from 'antd';
import { TicketDetails } from '../../types/ticket-details';
import { getTicketComments } from '../../services';
import { formatToIST } from '@/lib/utils';
import { getCrmType } from '../../../lib/ticket-utils';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from '@/components/ui/button';

const styles: TimelineProps['styles'] = {
    itemIcon: {
        borderColor: '#ffffff',   // white dot border in dark
        backgroundColor: '#000', // black background
    },
    itemContent: {
        marginBottom: "50px",
    },
    itemRail: {
        backgroundColor: '#ffffff'
    }
};


const stylesFn: TimelineProps['styles'] = (info) => {
    if (info.props.orientation === 'vertical') {
        return {
            root: {
                padding: '10px 6px',
                borderColor: '#ffffff',   // white dot border in dark
            },
            itemIcon: {
                borderColor: '#ffffff',   // white dot border in dark
                backgroundColor: '#000', // black background
            },
            itemContent: {
                marginBottom: "50px",
            },
            itemRail: {
                backgroundColor: '#ffffff'
            }
        } satisfies TimelineProps['styles'];
    }
    return {};
};
export default function ActivitiesView({ ticket }: { ticket: TicketDetails | null }) {
    const [loadingComments, setLoadingComments] = useState(false);
    const [commentsError, setCommentsError] = useState<string | null>(null);
    const [comments, setComments] = useState<any[]>([]);
    const crmType = getCrmType();

    useEffect(() => {
        if (!ticket?.id) return; // don't call API if ticket is not loaded yet
        fetchComments();
    }, [ticket?.id]);

    const fetchComments = async () => {
        setLoadingComments(true);
        setCommentsError(null);
        try {
            const token = localStorage.getItem("token");
            if (!token) throw new Error("No token found");

            const payload = {
                visit_id: "",
                ticket_id: String(ticket?.id),
            };

            const resp = await getTicketComments(token, payload);
            const comment = resp.data?.[0] as any;
            console.log("Comments response:", comment?.visit_note);

            if (resp.status && resp.data?.[0]) {
                // setComments(resp.data[0].visit_note);
                setComments((resp?.data?.[0] as any)?.visit_note || []);
                console.log("Comments responsesdfdsfdsfsdfds:", comments);
                // Example update — you can uncomment when ready
                // setTickets(resp.data[0].results);
                // setTotalPages(resp.data[0].total_pages || 1);
                // setTotalCount(resp.data[0].count || 0);
            } else {
                setCommentsError("No comments found or API error.");
            }
        } catch (err: any) {
            if (err.name === "AbortError") return; // ignore cancelled request
            setCommentsError(err.message || "Error loading comments.");
        } finally {
            setLoadingComments(false);
        }
    };

    const timelineItems = comments.map((c) => ({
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
                                    <Button variant="outline" size="sm" className="mt-2 w-fit dark:bg-white"
                                    >
                                        View Attachment
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent
                                    side="right"
                                    align="center"
                                    className="w-64 p-2"
                                >
                                    <a
                                        href={c.attachment.attachment}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="no-underline"
                                    >
                                        <img
                                            src={c.attachment.attachment}
                                            alt="Attachment preview"
                                            className="w-full h-auto rounded-md border object-contain"
                                        />
                                    </a>
                                    {/* </a> */}
                                </PopoverContent>

                            </Popover>
                        ) :
                    <TimeLineButton variant="outlined" size="middle" className="mt-2 w-fit dark:border-muted dark:text-white">
                        <a href={c.attachment.attachment} target="_blank" rel="noopener noreferrer">
                            View Attachment
                        </a>
                    </TimeLineButton>
                )}
            </div>
        ),

    }));

    const sharedProps = {
        items: timelineItems,
    };

    return (
        <div className="h-185 overflow-auto pr-4 custom-scroll">
            <Flex vertical gap="middle">
                <Typography.Title level={5} style={{ margin: 0 }} />

                {/* 🔄 Loading */}
                {loadingComments && (
                    <div className="py-6 text-center text-sm text-muted-foreground">
                        Loading activities...
                    </div>
                )}

                {/* 🚫 Empty state */}
                {!loadingComments && comments.length === 0 && (
                    <div className="py-6 text-center text-sm text-muted-foreground">
                        No Activities Found
                    </div>
                )}

                {/* ✅ Timeline */}
                {!loadingComments && comments.length > 0 && (
                    <div className="dark:border-white 
                dark:[&_.ant-timeline-item-tail]:border-l-2">
                        <Timeline
                            {...sharedProps}
                            titleSpan={crmType === "GoDeskless" ? "50%" : "25%"}
                            styles={stylesFn}
                            variant="filled"
                        />
                    </div>
                )}
            </Flex>
        </div>
    );

}