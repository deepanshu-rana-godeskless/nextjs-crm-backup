"use client";

import { Card } from '@/components/ui/card';
import { UpdateProfile } from '../helpers/profile/update-profile';
import { ProfileHeader } from '../helpers/profile/profile-header';

export default function ProfileSettingsView() {

  return (
    <Card>
      <ProfileHeader></ProfileHeader>
      <UpdateProfile></UpdateProfile>
    </Card>
  );
}