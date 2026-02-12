"use client";

import { CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from "@/components/ui/button";
import { authUtils } from '@/lib/auth-utils';
import { User } from 'lucide-react';
import { useState } from 'react';
import { ChangePasswordDialog } from './change-password-dialog';


export function ProfileHeader() {
    const token = authUtils.getToken() || '';
    const [changePwdOpen, setChangePwdOpen] = useState(false);

    return (
        <CardHeader>
            <div className='flex gap-2'>
                <div className='flex flex-col gap-2 flex-1'>
                    <div className="flex items-center gap-2">
                        <User className="w-5 h-5 text-primary" />
                        <CardTitle>Profile Settings</CardTitle>
                    </div>
                    <CardDescription>
                        Manage user profile and account settings
                    </CardDescription>
                </div>
                <Button className='cursor-pointer' onClick={() => setChangePwdOpen(true)}>Change Password?</Button>
            </div>

            <ChangePasswordDialog
                token={token}
                open={changePwdOpen}
                onClose={() => setChangePwdOpen(false)}
            />
        </CardHeader>
    );
}
