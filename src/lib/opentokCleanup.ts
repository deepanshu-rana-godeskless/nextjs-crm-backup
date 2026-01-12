export const stopOpenTokCall = () => {
  try {
    // Unpublish
    if (window.currentOTSession && window.currentPublisher) {
      window.currentOTSession.unpublish(window.currentPublisher);
    }

    // Stop camera + mic tracks
    const videoEl =
      window.currentPublisher?.element?.querySelector("video");

    const stream = videoEl?.srcObject as MediaStream | null;

    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }

    // Destroy publisher
    window.currentPublisher?.destroy?.();
    window.currentPublisher = null;

    // Unsubscribe
    if (window.currentSubscriber && window.currentOTSession) {
      window.currentOTSession.unsubscribe(window.currentSubscriber);
    }

    window.currentSubscriber = null;

    // Disconnect session
    window.currentOTSession?.disconnect();
    window.currentOTSession = null;

    window.currentStream = null;

    console.log("OpenTok fully stopped");
  } catch (e) {
    console.error("OpenTok cleanup failed", e);
  }
};