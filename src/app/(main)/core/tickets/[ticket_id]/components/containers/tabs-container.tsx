import React, { useState } from 'react';
import TabsView from '../views/tabs-view';
import { TABS } from '../helpers/tab-utils';

import { TicketDetails } from '../../../types/ticket';
interface TabsContainerProps {
  ticket: TicketDetails | null;
}
export default function TabsContainer({ ticket }: TabsContainerProps) {
  const [activeTab, setActiveTab] = useState(TABS[0].key);
  return <TabsView activeTab={activeTab} setActiveTab={setActiveTab} ticket={ticket} />;
}
