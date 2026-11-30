import { useGameStore } from '../stores/gameStore';

export function InteractionPrompt() {
  const activeTarget = useGameStore((s) => s.activeTarget);
  const experienceState = useGameStore((s) => s.experienceState);
  const touchControlsEnabled = useGameStore((s) => s.touchControlsEnabled);
  const triggerDoorOpen = useGameStore((s) => s.triggerDoorOpen);

  if (!activeTarget || touchControlsEnabled) return null;
  if (
    experienceState !== 'hallway' &&
    experienceState !== 'exploring' &&
    experienceState !== 'museum-intro'
  ) {
    return null;
  }

  const handleActivate = () => {
    if (activeTarget.type === 'door') {
      triggerDoorOpen();
    }
  };

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-30 pointer-events-auto">
      <button
        type="button"
        onClick={handleActivate}
        className="flex items-center gap-3 px-5 py-2.5 bg-[#1B1511]/95 border border-[#C9A45C]/60 text-[#F7F6F2] shadow-lg hover:bg-[#2A201A] transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center justify-center w-6 h-6 text-xs font-semibold bg-[#FFE2B5] text-[#1B1511]">
          E
        </span>
        <span className="text-sm font-medium tracking-wide whitespace-nowrap">
          {activeTarget.label}
        </span>
      </button>
    </div>
  );
}
