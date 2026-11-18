import { useEffect, useRef, useEffectEvent } from 'react';

import soundFileCaptions from '../assets/soundFile.vtt';
import soundFile from '../assets/soundFile.wav';
import { subscribeToIsPlayingSound } from '../Store';

const name = 'Meow sound';

function SoundPlayer() {
  const audioDomElement = useRef<HTMLAudioElement>(null);

  const onStart = useEffectEvent((): void => {
    audioDomElement.current?.play().catch((error: unknown) => {
      console.error(`Can't start playing ${name}`, error);
    });
  });

  const onStop = useEffectEvent((): void => {
    if (!audioDomElement.current) {
      console.warn(`Can't stop playing ${name}. Audio tag is missing.`);
      return;
    }

    audioDomElement.current.pause();
    audioDomElement.current.currentTime = 0;
  });

  const onIsPlayingSoundChange = useEffectEvent((isPlayingSound: boolean): void => {
    if (isPlayingSound) {
      onStart();
      return;
    }

    onStop();
  });

  useEffect(() => {
    const unsubscribe = subscribeToIsPlayingSound((isPlayingSound) => {
      onIsPlayingSoundChange(isPlayingSound);
    });

    return unsubscribe;
  }, []);

  return (
    <audio
      ref={audioDomElement}
      preload="auto"
      aria-label={name}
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
