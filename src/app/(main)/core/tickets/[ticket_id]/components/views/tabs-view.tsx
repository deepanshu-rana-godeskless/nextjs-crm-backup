import React from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { getVisibleTabs } from '../helpers/tab-utils';
import { getCrmType } from '../../../lib/ticket-utils';
import ScheduleVisitView from './schedule-visit-view';
import ChildTicketView from './child-ticket-view';
import EngageView from './engage-view';
import MapView from './map-view';
import ActivitiesView from './activities-view';
import { TicketDetails } from '../../types/ticket-details';
import { formatBadgeCount } from '../helpers/tab-utils';

interface TabsViewProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  ticket: TicketDetails | null;
  onVisitCreated?: () => void;
}
export default function TabsView({ activeTab, setActiveTab, ticket, onVisitCreated }: TabsViewProps) {
  console.log('ticket: ', ticket?.location_address?.latitude, ticket?.location_address?.longitude);
  const lat = ticket?.location_address?.latitude ? parseFloat(ticket.location_address.latitude) : 19.0760;
  const lng = ticket?.location_address?.longitude ? parseFloat(ticket.location_address.longitude) : 72.8777;
  
  // Get CRM type and filter tabs accordingly
  const crmType = React.useMemo(() => getCrmType(), []);
  const visibleTabs = React.useMemo(() => getVisibleTabs(crmType, ticket ?? undefined), [crmType, ticket]);

  // computee badge count for tabs
  const badgeCounts = React.useMemo(() => {
    return visibleTabs.reduce((acc, tab) => {
      if (tab.badge && typeof tab.badge === 'function' && ticket) {
        acc[tab.key] = tab.badge(ticket);
      }
      return acc;
    }, {} as Record<string, number | null>);
  }, [visibleTabs, ticket]);

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full h-full flex flex-col overflow-hidden">
      <TabsList className="flex gap-6 border-b border-border bg-transparent flex-shrink-0 px-2 shadow-none border-none rounded-none overflow-x-auto whitespace-nowrap scrollbar-hide w-full max-w-full">
        {visibleTabs.map(tab => (
          <TabsTrigger
            key={tab.key}
            value={tab.key}
            className={
              `relative capitalize px-0 pb-2 text-sm transition-colors duration-200 bg-transparent border-none rounded-none shadow-none outline-none focus:outline-none active:outline-none flex items-center gap-1 ` +
              (activeTab === tab.key ? "text-foreground font-semibold" : "text-muted-foreground font-medium")
            }
            style={{ boxShadow: 'none', background: 'none', border: 'none', borderRadius: 0 }}
          >
            <div className="relative inline-block">
              <span>{tab.label}</span>
              {badgeCounts[tab.key] !== null && badgeCounts[tab.key] !== undefined && (badgeCounts[tab.key] as number) > 0 && (
                <Badge className="absolute -top-0 -right-8 h-5 w-7 flex items-center justify-center p-0 rounded-full text-sm font-bold bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-400">
                  {formatBadgeCount(badgeCounts[tab.key])}
                </Badge>
              )}
            </div>
            <span
              className="absolute left-1/2 -translate-x-1/2 -bottom-0.5 h-[2px] bg-primary transition-all duration-200"
              style={{
                opacity: activeTab === tab.key ? 1 : 0,
                borderRadius: 0,
                width: '100px',
                minWidth: '100px',
                maxWidth: '100px',
              }}
            />
          </TabsTrigger>
        ))}
      </TabsList>
      <div className="border-dotted border-2 rounded-lg flex-1 py-3 px-2 overflow-hidden">
        {visibleTabs.some(tab => tab.key === 'child-ticket') && ticket && (
          <TabsContent value="child-ticket" className="h-full overflow-auto" ><ChildTicketView ticket={ticket} setActiveTab={setActiveTab} /></TabsContent>
        )}
        {visibleTabs.some(tab => tab.key === 'schedule-visit') && ticket && (
          <TabsContent value="schedule-visit" className="h-full overflow-auto" ><ScheduleVisitView ticket={ticket} onVisitCreated={onVisitCreated} /></TabsContent>
        )}
        {visibleTabs.some(tab => tab.key === 'engage') && ticket && (
          <TabsContent value="engage" className="h-full overflow-auto" ><EngageView ticket={ticket}/></TabsContent>
        )}
        {/* {visibleTabs.some(tab => tab.key === 'map') && ticket && (
          <TabsContent value="map" className="h-full overflow-auto" ><MapView homeLocation={{ latitude: lat, longitude: lng }} ticketId={ticket?.id} ticket={ticket} /></TabsContent>
        )} */}
        {visibleTabs.some(tab => tab.key === 'activities') && ticket && (
          <TabsContent value="activities" className="h-full overflow-hidden"><ActivitiesView ticket={ticket}/></TabsContent>
        )}
      </div>
    </Tabs>
  );
}
