"use client";

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Smartphone, Wifi, Battery, Settings } from 'lucide-react';

export default function MobileConfigurationView() {
  const [pushNotifications, setPushNotifications] = useState(true);
  const [offlineSync, setOfflineSync] = useState(false);
  const [autoUpdate, setAutoUpdate] = useState(true);

  return (
    <div className="space-y-6">
      {/* App Configuration */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-primary" />
            <CardTitle>Mobile App Configuration</CardTitle>
          </div>
          <CardDescription>
            Configure mobile application settings and behavior
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Push Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Enable push notifications for mobile devices
                </p>
              </div>
              <Switch 
                checked={pushNotifications} 
                onCheckedChange={setPushNotifications}
              />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Offline Synchronization</Label>
                <p className="text-sm text-muted-foreground">
                  Allow data synchronization when offline
                </p>
              </div>
              <Switch 
                checked={offlineSync} 
                onCheckedChange={setOfflineSync}
              />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Automatic Updates</Label>
                <p className="text-sm text-muted-foreground">
                  Automatically update the mobile application
                </p>
              </div>
              <Switch 
                checked={autoUpdate} 
                onCheckedChange={setAutoUpdate}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Performance Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Battery className="w-5 h-5 text-primary" />
            <CardTitle>Performance Settings</CardTitle>
          </div>
          <CardDescription>
            Optimize mobile app performance and battery usage
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cache-size">Cache Size (MB)</Label>
              <Input
                id="cache-size"
                type="number"
                defaultValue="50"
                placeholder="Enter cache size"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sync-interval">Sync Interval (minutes)</Label>
              <Input
                id="sync-interval"
                type="number"
                defaultValue="15"
                placeholder="Enter sync interval"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Changes */}
      <Card>
        <CardContent className="flex items-center justify-between p-6">
          <div>
            <p className="font-medium">Save Configuration</p>
            <p className="text-sm text-muted-foreground">
              Apply changes to mobile configuration settings
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">Reset</Button>
            <Button>Save Changes</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}