"use client";

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Building, Plus, Search, Filter, MoreHorizontal } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function AssetsView() {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Mock data for assets
  const assets = [
    { id: 1, name: 'Server Rack A1', type: 'Infrastructure', status: 'Active', location: 'Data Center 1', value: '$15,000' },
    { id: 2, name: 'Laptop Dell XPS', type: 'IT Equipment', status: 'Assigned', location: 'Office Floor 2', value: '$1,200' },
    { id: 3, name: 'Vehicle Fleet #001', type: 'Vehicle', status: 'In Use', location: 'Parking Lot A', value: '$25,000' },
    { id: 4, name: 'Conference Room TV', type: 'Office Equipment', status: 'Active', location: 'Meeting Room 1', value: '$800' },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active':
      case 'In Use':
        return 'bg-green-100 text-green-800';
      case 'Assigned':
        return 'bg-blue-100 text-blue-800';
      case 'Maintenance':
        return 'bg-yellow-100 text-yellow-800';
      case 'Retired':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Asset Management Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Building className="w-5 h-5 text-primary" />
                <CardTitle>Asset Management</CardTitle>
              </div>
              <CardDescription>
                Manage company assets and equipment inventory
              </CardDescription>
            </div>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Asset
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search assets..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select defaultValue="all">
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Asset Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="infrastructure">Infrastructure</SelectItem>
                <SelectItem value="it-equipment">IT Equipment</SelectItem>
                <SelectItem value="vehicle">Vehicle</SelectItem>
                <SelectItem value="office-equipment">Office Equipment</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
          </div>

          {/* Assets Table */}
          <div className="border rounded-lg">
            <div className="grid grid-cols-6 gap-4 p-4 border-b bg-muted/50 font-medium text-sm">
              <div>Asset Name</div>
              <div>Type</div>
              <div>Status</div>
              <div>Location</div>
              <div>Value</div>
              <div>Actions</div>
            </div>
            {assets.map((asset) => (
              <div key={asset.id} className="grid grid-cols-6 gap-4 p-4 border-b hover:bg-muted/50">
                <div className="font-medium">{asset.name}</div>
                <div className="text-muted-foreground">{asset.type}</div>
                <div>
                  <Badge className={getStatusColor(asset.status)}>
                    {asset.status}
                  </Badge>
                </div>
                <div className="text-muted-foreground">{asset.location}</div>
                <div className="font-medium">{asset.value}</div>
                <div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem>View Details</DropdownMenuItem>
                      <DropdownMenuItem>Edit Asset</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive">
                        Retire Asset
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Asset Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">248</div>
            <p className="text-muted-foreground text-sm">Total Assets</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-green-600">198</div>
            <p className="text-muted-foreground text-sm">Active Assets</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-yellow-600">25</div>
            <p className="text-muted-foreground text-sm">Under Maintenance</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">$2.4M</div>
            <p className="text-muted-foreground text-sm">Total Asset Value</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}