import React from 'react';
import { Card } from "@/components/ui/card";
import TopCardContainer from './top-card-container';
import RightSidebarCard from '../views/right-sidebar-card-view';
import TabsContainer from './tabs-container';

export default function TicketDetailsLayout() {
  return (
    <div className="flex bg-background text-foreground w-full h-full overflow-hidden">
      {/* Main Content Area */}
      <div className="flex flex-col flex-1 h-full overflow-hidden">
        {/* Top Card */}
        <div className="w-full p-2 flex-shrink-0">
          <TopCardContainer />
        </div>

        {/* Tabs and Content Area */}
        <div className="flex-1 px-4 pb-4 overflow-hidden">
          <TabsContainer />
        </div>
      </div>

      {/* Right Sidebar Card (full height, fixed width) */}
      <div className="hidden lg:flex flex-col h-full w-[22vw] min-w-[250px] max-w-[350px] flex-shrink-0 p-2">
        <Card className="h-full p-4 rounded-lg shadow-sm">
          <RightSidebarCard />
        </Card>
      </div>
    </div>
  );
}
