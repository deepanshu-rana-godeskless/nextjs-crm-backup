"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WandSparkles, CheckCircle, Circle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function GuidedSetupView() {
    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Guided Setup</h1>
                <p className="text-muted-foreground">
                    Follow these steps to get your asset management system configured properly.
                </p>
            </div>

            {/* Progress Card */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <WandSparkles className="h-5 w-5" />
                        Setup Progress
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">Overall Progress</span>
                            <span className="text-sm text-muted-foreground">0% Complete</span>
                        </div>
                        <div className="w-full bg-secondary rounded-full h-2">
                            <div className="bg-primary h-2 rounded-full" style={{ width: '0%' }}></div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Setup Steps */}
            <div className="grid gap-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Circle className="h-4 w-4" />
                            Configure Basic Settings
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground mb-4">
                            Set up your organization details and basic configuration.
                        </p>
                        <Button variant="outline" className="w-fit">
                            Start Setup <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Circle className="h-4 w-4" />
                            Set Up Inventory Types
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground mb-4">
                            Define the types of inventory items you'll be managing.
                        </p>
                        <Button variant="outline" className="w-fit" disabled>
                            Configure Types <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Circle className="h-4 w-4" />
                            Create Resource Categories
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground mb-4">
                            Set up your resource categories and management structure.
                        </p>
                        <Button variant="outline" className="w-fit" disabled>
                            Set Up Resources <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}