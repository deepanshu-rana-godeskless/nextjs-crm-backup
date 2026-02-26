import { TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function TabsNav() {
  return (
    <TabsList>
      <TabsTrigger value="identity">Identity</TabsTrigger>
      <TabsTrigger value="device">Device Assets</TabsTrigger>
      <TabsTrigger value="pdf">PDF Export</TabsTrigger>
    </TabsList>
  )
}