let ringtoneAudio: HTMLAudioElement | null = null;

export const playRingtone = () => {
  if (!ringtoneAudio) {
    ringtoneAudio = new Audio("/fieldlink/ringtone1.mp3");
    ringtoneAudio.loop = true;
  }

  ringtoneAudio
    .play()
    .then(() => console.log("🔔 Ringtone playing"))
    .catch(() => console.log("🔇 Autoplay blocked"));
};

export const stopRingtone = () => {
  if (!ringtoneAudio) return;

  ringtoneAudio.pause();
  ringtoneAudio.currentTime = 0;
};
