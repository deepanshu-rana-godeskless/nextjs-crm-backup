export {};

declare global {
  interface Window {
    OT: any;

    currentOTSession?: any;
    currentPublisher?: any;
    currentSubscriber?: any;
    currentStream?: any;
  }
}
