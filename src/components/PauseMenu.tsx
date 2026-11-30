import {
  Compass,
  Gamepad2,
  Hand,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { requestGyroscopePermission } from '../controls/GyroscopeControls';
import { useGameStore } from '../stores/gameStore';

export function PauseMenu() {
  const experienceState = useGameStore((s) => s.experienceState);
  const resumeFromPause = useGameStore((s) => s.resumeFromPause);
  const cameraSensitivity = useGameStore((s) => s.cameraSensitivity);
  const setCameraSensitivity = useGameStore((s) => s.setCameraSensitivity);
  const isMuted = useGameStore((s) => s.isMuted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const gyroEnabled = useGameStore((s) => s.gyroEnabled);
  const setGyroEnabled = useGameStore((s) => s.setGyroEnabled);
  const gyroPermissionDenied = useGameStore((s) => s.gyroPermissionDenied);
  const touchControlsEnabled = useGameStore((s) => s.touchControlsEnabled);
  const toggleTouchControls = useGameStore((s) => s.toggleTouchControls);
  const handLeadingEnabled = useGameStore((s) => s.handLeadingEnabled);
  const toggleHandLeading = useGameStore((s) => s.toggleHandLeading);
  const resetToHallway = useGameStore((s) => s.resetToHallway);

  if (experienceState !== 'paused') return null;

  const handleGyroToggle = async () => {
    if (gyroEnabled) {
      setGyroEnabled(false);
    } else {
      await requestGyroscopePermission();
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#120E0C]/80 px-4">
      <div className="w-full max-w-md bg-[#1D1612] border border-[#493326] p-8 shadow-2xl text-[#F7F6F2]">
        <div className="mb-6 pb-4 border-b border-[#493326]/70">
          <p className="text-xs tracking-[0.18em] uppercase text-[#C9A45C] mb-1">
            Gallery Paused
          </p>
          <h2 className="font-serif text-3xl font-medium">Love Museum</h2>
        </div>

        <div className="space-y-4 mb-8">
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="cam-sensitivity" className="text-[#D8CFC5]">
                Camera Sensitivity
              </label>
              <span className="tabular-nums text-[#FFE2B5]">
                {cameraSensitivity.toFixed(1)}x
              </span>
            </div>
            <input
              id="cam-sensitivity"
              type="range"
              min={0.4}
              max={2.2}
              step={0.1}
              value={cameraSensitivity}
              onChange={(e) => setCameraSensitivity(parseFloat(e.target.value))}
              className="w-full accent-[#C9A45C] cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between py-2 border-t border-[#493326]/50">
            <div>
              <span className="text-sm text-[#D8CFC5]">Gyroscope Camera</span>
              {gyroPermissionDenied && (
                <p className="text-[11px] text-[#C9A45C] mt-0.5">
                  Motion permission denied in browser settings
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleGyroToggle}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium bg-[#2B211B] border border-[#493326] hover:border-[#C9A45C] transition-colors cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-[#C9A45C]" />
              <span>{gyroEnabled ? 'On' : 'Off'}</span>
            </button>
          </div>

          <div className="flex items-center justify-between py-2 border-t border-[#493326]/50">
            <div>
              <span className="text-sm text-[#D8CFC5]">Hand Leading</span>
              <p className="text-[11px] text-[#9C8F82] mt-0.5">
                Open hand to walk, tilt to steer, close fist to stop
              </p>
            </div>
            <button
              type="button"
              onClick={toggleHandLeading}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium bg-[#2B211B] border border-[#493326] hover:border-[#C9A45C] transition-colors cursor-pointer"
            >
              <Hand className="w-3.5 h-3.5 text-[#C9A45C]" />
              <span>{handLeadingEnabled ? 'On' : 'Off'}</span>
            </button>
          </div>

          <div className="flex items-center justify-between py-2 border-t border-[#493326]/50">
            <span className="text-sm text-[#D8CFC5]">Touch Joystick</span>
            <button
              type="button"
              onClick={toggleTouchControls}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium bg-[#2B211B] border border-[#493326] hover:border-[#C9A45C] transition-colors cursor-pointer"
            >
              <Gamepad2 className="w-3.5 h-3.5 text-[#C9A45C]" />
              <span>{touchControlsEnabled ? 'Visible' : 'Hidden'}</span>
            </button>
          </div>

          <div className="flex items-center justify-between py-2 border-t border-[#493326]/50">
            <span className="text-sm text-[#D8CFC5]">Audio</span>
            <button
              type="button"
              onClick={toggleMute}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium bg-[#2B211B] border border-[#493326] hover:border-[#C9A45C] transition-colors cursor-pointer"
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-[#C9A45C]" />
                  <span>Muted</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#C9A45C]" />
                  <span>Enabled</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={resumeFromPause}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#F7F6F2] text-[#1D1612] hover:bg-[#FFE2B5] transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Resume Exploring</span>
          </button>

          <button
            type="button"
            onClick={resetToHallway}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#2B211B] text-[#E6DDD3] border border-[#493326] hover:border-[#C9A45C] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Return to Hallway</span>
          </button>
        </div>
      </div>
    </div>
  );
}
