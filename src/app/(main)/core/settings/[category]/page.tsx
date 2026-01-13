"use client";

import { notFound } from 'next/navigation';
import { useRouter, useParams } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

// Import view components
import MobileConfigurationView from '../components/views/mobile-configuration-view';
import ServerConfigurationView from '../components/views/server-configuration-view';
import ProfileSettingsView from '../components/views/profile-settings-view';
import EndUserLicenseAgreementView from '../components/views/end-user-license-agreement-view';
import KnowledgeBaseView from '../components/views/knowledge-base-view';
import QuickResponsesView from '../components/views/quick-responses-view';
import CustomizeAutoResponsesView from '../components/views/customize-auto-responses-view';
import NotificationsView from '../components/views/notifications-view';
import WhiteLabelView from '../components/views/white-label-view';
import PaymentSettingsView from '../components/views/payment-settings-view';
import RequestorsView from '../components/views/requestors-view';
import AgentsView from '../components/views/agents-view';
import GroupsView from '../components/views/groups-view';
import RolesView from '../components/views/roles-view';
import SkillsView from '../components/views/skills-view';
import ServiceCatalogView from '../components/views/service-catalog-view';
import ServiceTasksView from '../components/views/service-tasks-view';
import ChecklistsView from '../components/views/checklists-view';
import InventoryTypeView from '../components/views/inventory-type-view';
import InventoryView from '../components/views/inventory-view';
import AssetsView from '../components/views/assets-view';
import StockView from '../components/views/stock-view';
import ResourceTypesView from '../components/views/resource-types-view';
import ResourcesView from '../components/views/resources-view';
import FieldResourceView from '../components/views/field-resource-view';
import WarehouseMappingView from '../components/views/warehouse-mapping-view';
import ResourceInventoryView from '../components/views/resource-inventory-view';
import LocationsView from '../components/views/locations-view';
import InventoryDistributionView from '../components/views/inventory-distribution-view';
import ProductCatalogView from '../components/views/product-catalog-view';
import InventoryMapViewView from '../components/views/inventory-map-view-view';

import { SETTINGS_CATEGORIES, type SettingsCategory } from '../lib/settings-config';

export default function SettingsPage() {
  const params = useParams();
  const category = params.category as string;
  const router = useRouter();

  // Validate category exists
  if (!category || !SETTINGS_CATEGORIES[category as SettingsCategory]) {
    notFound();
  }

  const categoryConfig = SETTINGS_CATEGORIES[category as SettingsCategory];

  // Render appropriate component based on category
  const renderSettingsView = () => {
    switch (category) {
      case 'mobile-configuration':
        return <MobileConfigurationView />;
      case 'server-configuration':
        return <ServerConfigurationView />;
      case 'profile-settings':
        return <ProfileSettingsView />;
      case 'end-user-license-agreement':
        return <EndUserLicenseAgreementView />;
      case 'knowledge-base':
        return <KnowledgeBaseView />;
      case 'quick-responses':
        return <QuickResponsesView />;
      case 'customize-auto-responses':
        return <CustomizeAutoResponsesView />;
      case 'notifications':
        return <NotificationsView />;
      case 'white-label':
        return <WhiteLabelView />;
      case 'payment-settings':
        return <PaymentSettingsView />;
      case 'requestors':
        return <RequestorsView />;
      case 'agents':
        return <AgentsView />;
      case 'groups':
        return <GroupsView />;
      case 'roles':
        return <RolesView />;
      case 'skills':
        return <SkillsView />;
      case 'service-catalog':
        return <ServiceCatalogView />;
      case 'service-tasks':
        return <ServiceTasksView />;
      case 'checklists':
        return <ChecklistsView />;
      case 'inventory-type':
        return <InventoryTypeView />;
      case 'inventory':
        return <InventoryView />;
      case 'assets':
        return <AssetsView />;
      case 'stock':
        return <StockView />;
      case 'resource-types':
        return <ResourceTypesView />;
      case 'resources':
        return <ResourcesView />;
      case 'field-resource':
        return <FieldResourceView />;
      case 'warehouse-mapping':
        return <WarehouseMappingView />;
      case 'resource-inventory':
        return <ResourceInventoryView />;
      case 'locations':
        return <LocationsView />;
      case 'inventory-distribution':
        return <InventoryDistributionView />;
      case 'product-catalog':
        return <ProductCatalogView />;
      case 'inventory-map-view':
        return <InventoryMapViewView />;
      default:
        notFound();
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2">
        <Button 
          variant="ghost" 
          size="sm" 
          className="h-8 px-2"
          onClick={() => router.push('/core/settings')}
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Back to Settings
        </Button>
      </div>

      {/* Page Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <categoryConfig.icon className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{categoryConfig.title}</h1>
            <p className="text-muted-foreground">{categoryConfig.description}</p>
          </div>
        </div>
      </div>

      {/* Settings Content */}
      <div className="flex-1">
        {renderSettingsView()}
      </div>
    </div>
  );
}