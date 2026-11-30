import { useState } from 'react';
import { ChevronDown, ChevronUp, Pause, Volume2, VolumeX } from 'lucide-react';
import { SceneManager } from './app/SceneManager';
import { InteractionPrompt } from './components/InteractionPrompt';
import { LoadingScreen } from './components/LoadingScreen';
import { PauseMenu } from './components/PauseMenu';
import { useGameStore } from './stores/gameStore';

export default function App() {
  const experienceState = useGameStore((s) => s.experienceState);
  const currentZone = useGameStore((s) => s.currentZone);
  const doorState = useGameStore((s) => s.doorState);
  const isMuted = useGameStore((s) => s.isMuted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const togglePause = useGameStore((s) => s.togglePause);
  const [hudExpanded, setHudExpanded] = useState(true);

  const showHud = experienceState !== 'loading';

  const zoneTitle =
    currentZone === 'hallway'
      ? doorState === 'open'
        ? 'Entrance Threshold'
        : 'Entrance Hallway'
      : 'Main Gallery';

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#161210]">
      <SceneManager />

      {showHud && (
        <>
          {/* Minimal Top-Left Museum Plaque */}
          <div className="fixed top-5 left-6 z-20 pointer-events-none">
            <div className="flex items-center gap-3 text-xs tracking-wide text-[#F7F6F2] bg-[#1A1411]/88 border border-[#493326]/70 px-4 py-2">
              <span className="font-serif text-base font-medium text-[#FFE2B5]">
                Love Museum
              </span>
              <span className="text-[#8E7D6F]" aria-hidden="true">
                ·
              </span>
              <span className="text-[#D8CFC5]">{zoneTitle}</span>
            </div>
          </div>

          {/* Collapsible Bottom Control Dock */}
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center">
            <button
              type="button"
              onClick={() => setHudExpanded((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] text-[#D8CFC5] bg-[#1A1411]/90 border border-b-0 border-[#493326]/70 hover:text-[#FFE2B5] transition-colors cursor-pointer"
            >
              {hudExpanded ? (
                <>
                  <ChevronDown className="w-3 h-3" />
                  <span>Hide Controls</span>
                </>
              ) : (
                <>
                  <ChevronUp className="w-3 h-3" />
                  <span>Show Controls</span>
                </>
              )}
            </button>

            {hudExpanded && (
              <div className="flex items-center gap-4 px-5 py-2 bg-[#1A1411]/92 border border-[#493326]/80 text-xs text-[#D8CFC5] shadow-xl">
                <span className="hidden sm:inline whitespace-nowrap">
                  WASD Walk · Shift Run · Drag Look · E Interact
                </span>
                <span className="sm:hidden whitespace-nowrap">
                  Drag to Look · E Open
                </span>
                <span className="text-[#493326]" aria-hidden="true">
                  |
                </span>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                  className="inline-flex items-center gap-1.5 text-[#F7F6F2] hover:text-[#FFE2B5] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isMuted ? (
                    <VolumeX className="w-3.5 h-3.5 text-[#C9A45C]" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-[#C9A45C]" />
                  )}
                  <span>{isMuted ? 'Muted' : 'Sound'}</span>
                </button>
                <button
                  type="button"
                  onClick={togglePause}
                  aria-label="Pause menu"
                  className="inline-flex items-center gap-1.5 text-[#F7F6F2] hover:text-[#FFE2B5] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Pause className="w-3.5 h-3.5 text-[#C9A45C]" />
                  <span>Menu</span>
                </button>
              </div>
            )}
          </div>
        </>
      )}

      <InteractionPrompt />
      <PauseMenu />
      <LoadingScreen />
    </main>
  );
}
