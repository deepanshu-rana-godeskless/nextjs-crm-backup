interface StepVideoPanelProps {
  videoSrc: string;
}

export function StepVideoPanel({ videoSrc }: StepVideoPanelProps) {
  return (
    <div className="sticky">
      <div className="rounded-xl border overflow-hidden bg-black shadow-sm">
        <video
          className="w-full aspect-video"
          controls
          controlsList="nodownload"
          crossOrigin="anonymous"
          preload="metadata"
        >
          <source src={videoSrc} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </div>
    </div>
  );
}
