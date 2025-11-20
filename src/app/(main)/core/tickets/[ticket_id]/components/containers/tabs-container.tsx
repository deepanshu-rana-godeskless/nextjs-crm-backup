import React, { useState } from 'react';
import TabsView from '../views/tabs-view';
import { TABS } from '../helpers/tab-utils';

export default function TabsContainer() {
  const [activeTab, setActiveTab] = useState(TABS[0].key);
  return <TabsView activeTab={activeTab} setActiveTab={setActiveTab} />;
}
