import { useCallback } from 'react';

export const useAudio = () => {
  const playBell = useCallback(() => {
    if (typeof window === 'undefined') return;

    try {
      const ctx = new AudioContext();

      [880, 1320, 1760].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.value = freq;

        osc.connect(gain);
        gain.connect(ctx.destination);

        const now = ctx.currentTime;
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.3 / (i + 1), now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2);

        osc.start(now);
        osc.stop(now + 2);

        osc.onended = () => {
          osc.disconnect();
          gain.disconnect();
        };
      });

      setTimeout(() => ctx.close(), 2500);
    } catch (e) {
      console.error('Web Audio API error:', e);
    }
  }, []);

  const playBackground = useCallback(() => {}, []);
  const pauseBackground = useCallback(() => {}, []);
  const toggleBackground = useCallback(() => {}, []);
  const setVolume = useCallback((_volume: number) => {}, []);

  return {
    playBell,
    playBackground,
    pauseBackground,
    toggleBackground,
    setVolume,
  };
};
