import React from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { TABS } from '../helpers/tab-utils';
import ScheduleVisitView from './schedule-visit-view';
import ChildTicketView from './child-ticket-view';
import EngageView from './engage-view';
import MapView from './map-view';
import ActivitiesView from './activities-view';
import { TicketDetails } from '../../types/ticket-details';

export default function TabsView({ activeTab, setActiveTab , ticket}: { activeTab: string, setActiveTab: (tab: string) => void, ticket: TicketDetails | null }) {
  console.log("TabsView ticket:", ticket?.visit_details);
  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full h-full flex flex-col overflow-hidden">
      <TabsList className="flex gap-2 border-b mb-2 bg-card flex-shrink-0">
        {TABS.map(tab => (
          <TabsTrigger key={tab.key} value={tab.key} className="capitalize">
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      <div className="border-dotted border-2 border-muted rounded-lg flex-1 p-4 overflow-hidden">
        <TabsContent value="child-ticket" className="h-full overflow-hidden"><ChildTicketView ticket={ticket} /></TabsContent>
        <TabsContent value="schedule-visit" className="h-full overflow-hidden"><ScheduleVisitView /></TabsContent>
        <TabsContent value="engage" className="h-full overflow-hidden"><EngageView /></TabsContent>
        <TabsContent value="map" className="h-full overflow-hidden"><MapView /></TabsContent>
        <TabsContent value="activities" className="h-full overflow-hidden"><ActivitiesView /></TabsContent>
      </div>
    </Tabs>
  );
}
