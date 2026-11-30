import { useRef, useState } from 'react';
import { Compass, Footprints, Hand } from 'lucide-react';
import { canPlayerMoveInState } from '../app/GameState';
import { useGameStore } from '../stores/gameStore';
import { requestGyroscopePermission } from './GyroscopeControls';
import { playerInputState } from './KeyboardControls';

const JOYSTICK_RADIUS = 46;

export function MobileControls() {
  const touchControlsEnabled = useGameStore((s) => s.touchControlsEnabled);
  const experienceState = useGameStore((s) => s.experienceState);
  const activeTarget = useGameStore((s) => s.activeTarget);
  const triggerDoorOpen = useGameStore((s) => s.triggerDoorOpen);
  const gyroEnabled = useGameStore((s) => s.gyroEnabled);
  const setGyroEnabled = useGameStore((s) => s.setGyroEnabled);
  const handLeadingEnabled = useGameStore((s) => s.handLeadingEnabled);
  const toggleHandLeading = useGameStore((s) => s.toggleHandLeading);

  const padRef = useRef<HTMLDivElement>(null);
  const activePointerId = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [isRunning, setIsRunning] = useState(false);

  if (!touchControlsEnabled || !canPlayerMoveInState(experienceState)) {
    return null;
  }

  const updateStickFromPointer = (clientX: number, clientY: number) => {
    const pad = padRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);

    if (dist > JOYSTICK_RADIUS) {
      dx = (dx / dist) * JOYSTICK_RADIUS;
      dy = (dy / dist) * JOYSTICK_RADIUS;
    }

    const normX = dx / JOYSTICK_RADIUS;
    const normY = -dy / JOYSTICK_RADIUS; // +Y is forward
    const mag = Math.min(1, dist / JOYSTICK_RADIUS);

    playerInputState.joystickX = normX;
    playerInputState.joystickY = normY;
    const runningNow = mag > 0.78;
    playerInputState.run = runningNow;
    setIsRunning(runningNow);
    setKnobOffset({ x: dx, y: dy });
  };

  const resetStick = () => {
    activePointerId.current = null;
    playerInputState.joystickX = 0;
    playerInputState.joystickY = 0;
    playerInputState.run = false;
    setIsRunning(false);
    setKnobOffset({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (activePointerId.current !== null) return;
    activePointerId.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateStickFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    e.stopPropagation();
    updateStickFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    e.stopPropagation();
    resetStick();
  };

  const handleToggleGyro = async () => {
    if (gyroEnabled) {
      setGyroEnabled(false);
    } else {
      await requestGyroscopePermission();
    }
  };

  const handleInteract = () => {
    if (activeTarget?.type === 'door') {
      triggerDoorOpen();
    }
  };

  return (
    <div className="fixed inset-0 z-30 pointer-events-none">
      {/* Left Virtual Walking Joystick */}
      <div className="fixed bottom-16 left-5 sm:left-8 pointer-events-auto flex flex-col items-center gap-2">
        <div
          ref={padRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="slider"
          aria-label="Movement joystick"
          aria-valuetext={isRunning ? 'Running' : 'Walking'}
          className="relative w-28 h-28 rounded-full bg-[#1B1511]/75 border border-[#C9A45C]/55 shadow-xl touch-none flex items-center justify-center cursor-grab active:cursor-grabbing"
        >
          {/* Inner directional guide ring */}
          <div className="w-16 h-16 rounded-full border border-[#C9A45C]/20 pointer-events-none" />

          {/* Movable thumb puck */}
          <div
            style={{
              transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
            }}
            className={`absolute w-12 h-12 rounded-full border shadow-md flex items-center justify-center pointer-events-none transition-colors ${
              isRunning
                ? 'bg-[#FFE2B5] border-[#F7F6F2] text-[#1B1511]'
                : 'bg-[#493326] border-[#C9A45C] text-[#FFE2B5]'
            }`}
          >
            <Footprints className="w-4 h-4" />
          </div>
        </div>
        <span className="text-[11px] tracking-wider uppercase text-[#D8CFC5]/90">
          {isRunning ? 'Running' : 'Walk'}
        </span>
      </div>

      {/* Right Action Cluster: Interact, Hand Lead & Gyroscope Toggles */}
      <div className="fixed bottom-16 right-5 sm:right-8 pointer-events-auto flex flex-col items-end gap-2.5">
        {activeTarget && (
          <button
            type="button"
            onClick={handleInteract}
            className="flex items-center gap-2.5 px-5 py-3.5 bg-[#FFE2B5] text-[#1B1511] border border-[#C9A45C] shadow-xl active:scale-95 transition-transform cursor-pointer"
          >
            <Hand className="w-4 h-4" />
            <span className="text-sm font-semibold whitespace-nowrap">
              {activeTarget.type === 'door' ? 'Open Door' : activeTarget.label}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={toggleHandLeading}
          aria-pressed={handLeadingEnabled}
          className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium border shadow-lg transition-colors cursor-pointer ${
            handLeadingEnabled
              ? 'bg-[#2E231C] border-[#FFE2B5] text-[#FFE2B5]'
              : 'bg-[#1B1511]/85 border-[#493326] text-[#D8CFC5]'
          }`}
        >
          <Hand className="w-4 h-4" />
          <span className="whitespace-nowrap">
            {handLeadingEnabled ? 'Hand Lead On' : 'Hand Lead'}
          </span>
        </button>

        <button
          type="button"
          onClick={handleToggleGyro}
          aria-pressed={gyroEnabled}
          className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium border shadow-lg transition-colors cursor-pointer ${
            gyroEnabled
              ? 'bg-[#2E231C] border-[#FFE2B5] text-[#FFE2B5]'
              : 'bg-[#1B1511]/85 border-[#493326] text-[#D8CFC5]'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span className="whitespace-nowrap">
            {gyroEnabled ? 'Gyro On' : 'Gyro Off'}
          </span>
        </button>
      </div>
    </div>
  );
}
