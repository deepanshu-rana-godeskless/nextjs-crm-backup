import { useEffect, useState } from 'react';
import { Button, Flex, Timeline, TimelineProps, Typography } from 'antd';
import { TicketDetails } from '../../types/ticket-details';
import { getTicketComments } from '../../services';
import { formatToIST } from '@/lib/utils';
import { getCrmType } from '../../../lib/ticket-utils';

const styles: TimelineProps['styles'] = {
    itemIcon: {
        borderColor: '#A294F9',
    },
    itemContent: {
        marginBottom: "50px",   // spacing
    },
};

const stylesFn: TimelineProps['styles'] = (info) => {
    if (info.props.orientation === 'vertical') {
        return {
            root: {
                padding: '10px 6px',
                border: '1px solid #A294F9',
            },
            itemIcon: {
                borderColor: '#A294F9',
            },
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
                    <Button variant="outlined" size="middle" className="mt-2 w-fit">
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
                    <Timeline
                        items={timelineItems}
                        titleSpan={crmType === "GoDeskless" ? "50%" : "25%"}
                        styles={styles}
                        variant="filled"
                    />
                )}
            </Flex>
        </div>
    );

}