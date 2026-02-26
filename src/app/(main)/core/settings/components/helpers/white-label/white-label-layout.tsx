"use client"

import { Tabs, TabsContent } from "@/components/ui/tabs"
import DeviceAssets from "./devices-assets"
import LivePreview from "./live-preview"
import TabsNav from "./tabs-nav"
import { useState } from "react"
import { Input } from "@/components/ui/input";
import PDFExport from "./pdf-export"
import LogoUploader from "./logo-uploader"
import SettingsSection from "./settings-section"

export default function WhiteLabelLayout() {
    const [companyName, setCompanyName] = useState("");
    const [logo, setLogo] = useState<string | null>(null);
    const [favicon, setFavicon] = useState<string | null>(null);

    // Device Assets
    const [phoneSplash, setPhoneSplash] = useState<string | null>(null);
    const [phoneBg, setPhoneBg] = useState<string | null>(null);

    const [tabletSplash, setTabletSplash] = useState<string | null>(null);
    const [tabletBg, setTabletBg] = useState<string | null>(null);

    // Pdf Export
    const [coverPage, setCoverPage] = useState<string | null>(null);
    const [borderColor, setBorderColor] = useState("#000000");
    const [borderWidth, setBorderWidth] = useState(4);

    return (
        <div className="p-8 space-y-6">

            <div className="grid grid-cols-3 gap-6">
                <div className="col-span-2">
                    <Tabs defaultValue="identity" className="space-y-4">
                        <TabsNav />

                        <TabsContent value="identity" className="space-y-6 mt-0">

                            {/* Company Identity */}
                            <SettingsSection
                                title="Company Identity"
                                description="Basic information about your brand that appears across the platform."
                            >
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Company Name</label>
                                        <Input
                                            value={companyName}
                                            onChange={(e: any) => setCompanyName(e.target.value)}
                                            placeholder="Your company name"
                                            type="text"
                                        />
                                    </div>
                                </div>
                            </SettingsSection>

                            {/* Logos */}
                            <SettingsSection
                                title="Logos"
                                description="Upload your brand assets. They'll replace default branding across the platform."
                            >
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    <LogoUploader
                                        label="Primary Logo"
                                        sublabel="Used in the header and emails"
                                        value={logo}
                                        onChange={setLogo}
                                        recommended="240×60px"
                                    />

                                    <LogoUploader
                                        label="Favicon"
                                        sublabel="Browser tab icon"
                                        value={favicon}
                                        onChange={setFavicon}
                                        recommended="32×32px"
                                    />
                                </div>
                            </SettingsSection>
                        </TabsContent>

                        <TabsContent value="device">
                            <DeviceAssets
                                type="phone"
                                splashScreen={phoneSplash}
                                background={phoneBg}
                                onSplashScreenChange={setPhoneSplash}
                                onBackgroundChange={setPhoneBg}
                            />

                            <DeviceAssets
                                type="tablet"
                                splashScreen={tabletSplash}
                                background={tabletBg}
                                onSplashScreenChange={setTabletSplash}
                                onBackgroundChange={setTabletBg}
                            />
                        </TabsContent>

                        <TabsContent value="pdf">
                            <PDFExport
                                coverPage={coverPage}
                                borderColor={borderColor}
                                borderWidth={borderWidth}
                                onCoverPageChange={setCoverPage}
                                onBorderColorChange={setBorderColor}
                                onBorderWidthChange={setBorderWidth}
                            />
                        </TabsContent>
                    </Tabs>
                </div>

                <LivePreview />
            </div>
        </div>
    )
}