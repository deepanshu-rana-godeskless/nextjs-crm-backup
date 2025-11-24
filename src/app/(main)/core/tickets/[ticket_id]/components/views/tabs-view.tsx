import React from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { TABS } from '../helpers/tab-utils';
import ScheduleVisitView from './schedule-visit-view';
import ChildTicketView from './child-ticket-view';
import EngageView from './engage-view';
import MapView from './map-view';
import ActivitiesView from './activities-view';
import { TicketDetails } from '../../types/ticket-details';
import MapWithToggle from './map-view';
interface TabsCardProps {
  ticket: TicketDetails | null;
}
export default function TabsView({ activeTab, setActiveTab, ticket }: { activeTab: string, setActiveTab: (tab: string) => void, ticket: TicketDetails | null }) {
  console.log('ticket: ', ticket?.location_address?.latitude, ticket?.location_address?.longitude);
  const lat = ticket?.location_address?.latitude ? parseFloat(ticket.location_address.latitude) : 19.0760;
  const lng = ticket?.location_address?.longitude ? parseFloat(ticket.location_address.longitude) : 72.8777;
  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full h-full flex flex-col overflow-hidden">
      <TabsList className="flex gap-6 border-b border-border bg-transparent flex-shrink-0 px-2 shadow-none border-none rounded-none overflow-x-auto whitespace-nowrap scrollbar-hide w-full max-w-full">
        {TABS.map(tab => (
          <TabsTrigger
            key={tab.key}
            value={tab.key}
            className={
              `relative capitalize px-0 pb-2 text-sm transition-colors duration-200 bg-transparent border-none rounded-none shadow-none outline-none focus:outline-none active:outline-none ` +
              (activeTab === tab.key ? "text-foreground font-semibold" : "text-muted-foreground font-medium")
            }
            style={{ boxShadow: 'none', background: 'none', border: 'none', borderRadius: 0 }}
          >
            {tab.label}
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
      <div className="border-dotted border-2 rounded-lg flex-1 p-4 overflow-hidden">
        <TabsContent value="child-ticket" className="h-full overflow-hidden"><ChildTicketView /></TabsContent>
        <TabsContent value="schedule-visit" className="h-full overflow-hidden"><ScheduleVisitView /></TabsContent>
        <TabsContent value="engage" className="h-full overflow-hidden"><EngageView /></TabsContent>
        <TabsContent value="map" className="h-full overflow-hidden">
          {/* <MapView lat={lat} lng={lng} ticket={ticket} /> */}
          <MapWithToggle
            token={""} // pass the token if required
            homeLocation={{ latitude: lat, longitude: lng }}
            ticketId={ticket?.id}
            ticket={ticket}
          />
        </TabsContent>
        <TabsContent value="activities" className="h-full overflow-hidden"><ActivitiesView /></TabsContent>
      </div>
    </Tabs>
  );
}
