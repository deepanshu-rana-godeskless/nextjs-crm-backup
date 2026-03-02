import { TabsList, TabsTrigger } from "@/components/ui/tabs"
import { WhiteLabelConfig } from "../../../types/white-label"

interface TabsNavProps {
  whiteLabelConfig: WhiteLabelConfig
}

export default function TabsNav({
  whiteLabelConfig
}: TabsNavProps) {
  return (
    <TabsList className="p-2 h-auto align-self">
      {whiteLabelConfig.admin_white_label && <TabsTrigger value="admin">GoDeskless Admin</TabsTrigger>}
      {whiteLabelConfig.snaphelpweb_white_labelling && <TabsTrigger value="snapHelp">SnapHelp</TabsTrigger>}
      {whiteLabelConfig.white_labled_app && <TabsTrigger value="trackHelp">TrackHelp Pro App</TabsTrigger>}
      <TabsTrigger value="pdf">PDF Export</TabsTrigger>
    </TabsList>
  )
}