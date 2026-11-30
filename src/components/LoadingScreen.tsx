import { useEffect, useState } from 'react';
import { requestGyroscopePermission } from '../controls/GyroscopeControls';
import { useGameStore } from '../stores/gameStore';
import { soundEffects } from '../utils/soundEffects';

export function LoadingScreen() {
  const experienceState = useGameStore((s) => s.experienceState);
  const startExperience = useGameStore((s) => s.startExperience);
  const touchControlsEnabled = useGameStore((s) => s.touchControlsEnabled);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 450);
    return () => window.clearTimeout(timer);
  }, []);

  if (experienceState !== 'loading') return null;

  const handleEnter = () => {
    soundEffects.playUiChime();
    if (touchControlsEnabled) {
      void requestGyroscopePermission();
    }
    startExperience();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#181310] text-[#F7F6F2] px-6">
      <div className="max-w-lg w-full text-center border border-[#493326]/70 bg-[#211A15] px-8 py-12 shadow-2xl">
        <p className="text-xs tracking-[0.22em] uppercase text-[#C9A45C] mb-4">
          Private Exhibition
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-medium tracking-tight text-[#F7F6F2] mb-4">
          Love Museum
        </h1>
        <p className="text-sm leading-relaxed text-[#D8CFC5] max-w-md mx-auto mb-9">
          Step into the hallway, open the walnut doors ahead, and wander through
          an intimate gallery of shared moments.
        </p>

        <button
          type="button"
          disabled={!ready}
          onClick={handleEnter}
          className="inline-flex items-center justify-center px-8 py-3 text-sm font-medium tracking-wide bg-[#F7F6F2] text-[#1D1612] hover:bg-[#FFE2B5] transition-colors cursor-pointer disabled:opacity-50"
        >
          {ready ? 'Enter Hallway' : 'Preparing Gallery...'}
        </button>

        <p className="mt-8 text-xs text-[#9C8F82]">
          {touchControlsEnabled
            ? 'Joystick to walk · Turn phone or drag to look · Tap Open to interact'
            : 'WASD to walk · Drag to look · Shift to run · E to interact'}
        </p>
      </div>
    </div>
  );
}
