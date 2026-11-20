import { useEffect, useRef, useEffectEvent } from 'react';

import soundFileCaptions from '../assets/soundFile.vtt';
import soundFile from '../assets/soundFile.wav';
import { subscribeToCollisions, useIsSoundDisabled, useStoreActions } from '../Store';

type SoundPlayerProps = {
  sound: string;
};

function SoundPlayer({ sound }: SoundPlayerProps) {
  const audioDomElement = useRef<HTMLAudioElement>(null);
  const { setSoundStarted, setSoundStopped } = useStoreActions();
  const isSoundDisabled = useIsSoundDisabled();

  const onCollision = useEffectEvent((): void => {
    if (isSoundDisabled || !audioDomElement.current) {
      return;
    }

    audioDomElement.current.currentTime = 0;
    audioDomElement.current.play().catch((error: unknown) => {
      console.error(`Can't play ${sound}:`, error);
    });
  });

  useEffect(() => {
    const unsubscribe = subscribeToCollisions(() => {
      onCollision();
    });

    return unsubscribe;
  }, []);

  return (
    <audio
      ref={audioDomElement}
      preload="auto"
      aria-label={sound}
      onPlay={setSoundStarted}
      onEnded={setSoundStopped}
      onPause={setSoundStopped}
    >
      <source
        src={soundFile}
        type="audio/wav"
        data-testid="audio-file"
      />
      <track
        kind="captions"
        src={soundFileCaptions}
        data-testid="subtitles-file"
        default
      />
    </audio>
  );
}

export default SoundPlayer;
