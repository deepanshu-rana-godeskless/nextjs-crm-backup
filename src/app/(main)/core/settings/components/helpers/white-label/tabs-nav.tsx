import { TabsList, TabsTrigger } from "@/components/ui/tabs"
import { WhiteLabelConfig } from "../../../types/white-label"
import { Skeleton } from "@/components/ui/skeleton"

interface TabsNavProps {
  loading: Boolean
  whiteLabelConfig: WhiteLabelConfig
}

export function TabsListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <TabsList className="p-2 h-auto self-center gap-2">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className="h-9 w-32 rounded-md bg-background/80" />
      ))}
    </TabsList>
  )
}

export default function TabsNav({
  loading,
  whiteLabelConfig
}: TabsNavProps) {
  return (
    loading ? (
      <TabsListSkeleton />
    ) : (
      <TabsList className="p-2 h-auto self-center">
        {whiteLabelConfig.admin_white_label && (
          <TabsTrigger className="cursor-pointer" value="admin">GoDeskless Admin</TabsTrigger>
        )}
        {whiteLabelConfig.snaphelpweb_white_labelling && (
          <TabsTrigger className="cursor-pointer" value="snapHelp">SnapHelp</TabsTrigger>
        )}
        {whiteLabelConfig.white_labled_app && (
          <TabsTrigger className="cursor-pointer" value="trackHelp">TrackHelp Pro App</TabsTrigger>
        )}
        <TabsTrigger className="cursor-pointer" value="pdf">PDF Export</TabsTrigger>
      </TabsList>
    )
  )
}