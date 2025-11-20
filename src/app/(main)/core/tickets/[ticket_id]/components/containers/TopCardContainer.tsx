import React from 'react';
import { Card } from "@/components/ui/card";
import TopCard from '../views/topcard-view';

export default function TopCardContainer() {
  return (
    <Card className="w-full p-4 rounded-lg shadow-sm" style={{ minHeight: '15vh', maxHeight: '20vh' }}>
      <TopCard />
    </Card>
  );
}