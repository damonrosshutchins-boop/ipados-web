import { useEffect, useState, type ReactNode } from 'react';
import { useOS } from '../state';
import { Slider } from './ui';
import {
  AirplaneIcon,
  BellIcon,
  BluetoothIcon,
  CalculatorIcon,
  CameraIcon,
  CellularIcon,
  FlashlightIcon,
  LockIcon,
  MoonIcon,
  ScreenMirrorIcon,
  SunIcon,
  TimerIcon,
  VolumeIcon,
  VolumeMuteIcon,
  WifiIcon,
} from '../icons';
import { AppIcon } from './AppIcon';

function CircleButton({
  icon,
  label,
  active = false,
  tone = 'blue',
  onClick,
}: {
  icon: ReactNode;
  label: string;
  active?: boolean;
  tone?: 'blue' | 'green' | 'orange' | 'purple' | 'red' | 'gray';
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`cc-circle-btn ${active ? `on tone-${tone}` : ''}`}
      onClick={onClick}
      aria-pressed={active}
      title={label}
    >
      <span className="cc-circle">{icon}</span>
      <span className="cc-circle-label">{label}</span>
    </button>
  );
}

export function ControlCenter() {
  const { state, update, ccOpen, toggleCC, openApp, toast } = useOS();
  const [flashlight, setFlashlight] = useState(false);

  useEffect(() => {
    if (!ccOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') toggleCC();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ccOpen, toggleCC]);

  if (!ccOpen) return null;

  const toggleAirplane = () => {
    if (state.airplane) {
      update({ airplane: false });
    } else {
      update({ airplane: true, wifi: false, bluetooth: false, cellular: false });
    }
  };

  const toggleWifi = () => {
    if (!state.wifi && state.airplane) update({ airplane: false });
    update({ wifi: !state.wifi });
  };

  const toggleBluetooth = () => {
    if (!state.bluetooth && state.airplane) update({ airplane: false });
    update({ bluetooth: !state.bluetooth });
  };

  const toggleCellular = () => {
    if (!state.cellular && state.airplane) update({ airplane: false });
    update({ cellular: !state.cellular });
  };

  const brightness = state.brightness;
  const volume = state.volume;

  return (
    <div
      className="overlay-layer cc-layer"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) toggleCC();
      }}
    >
      <aside className="control-center" role="dialog" aria-label="Control Center">
        <div className="cc-connect">
          <CircleButton icon={<AirplaneIcon size={20} />} label="Airplane" active={state.airplane} tone="orange" onClick={toggleAirplane} />
          <CircleButton icon={<CellularIcon size={20} />} label="Cellular" active={state.cellular} tone="green" onClick={toggleCellular} />
          <CircleButton icon={<WifiIcon size={20} />} label="Wi-Fi" active={state.wifi} tone="blue" onClick={toggleWifi} />
          <CircleButton icon={<BluetoothIcon size={20} />} label="Bluetooth" active={state.bluetooth} tone="blue" onClick={toggleBluetooth} />
        </div>

        <div className="cc-slider-col cc-brightness">
          <Slider
            vertical
            value={brightness}
            min={0.25}
            max={1}
            step={0.01}
            onChange={(v) => update({ brightness: v })}
            icon={<SunIcon size={18} />}
            ariaLabel="Brightness"
          />
        </div>
        <div className="cc-slider-col cc-volume">
          <Slider
            vertical
            value={volume}
            min={0}
            max={1}
            step={0.01}
            onChange={(v) => update({ volume: v })}
            icon={volume === 0 ? <VolumeMuteIcon size={18} /> : <VolumeIcon size={18} />}
            ariaLabel="Volume"
          />
        </div>

        <button type="button" className="cc-music" onClick={() => openApp('music')}>
          <span className="cc-music-art">
            <AppIcon id="music" size={44} />
          </span>
          <span className="cc-music-text">
            <b>Music</b>
            <small>Tap to open Music</small>
          </span>
        </button>

        <div className="cc-row">
          <CircleButton
            icon={<LockIcon size={20} />}
            label="Rotation Lock"
            active={state.rotationLock}
            tone="red"
            onClick={() => update({ rotationLock: !state.rotationLock })}
          />
          <CircleButton
            icon={<MoonIcon size={20} />}
            label="Do Not Disturb"
            active={state.dnd}
            tone="purple"
            onClick={() => update({ dnd: !state.dnd })}
          />
          <CircleButton
            icon={<ScreenMirrorIcon size={20} />}
            label="Mirroring"
            onClick={() => toast('No displays found in this demo.')}
          />
          <CircleButton
            icon={<BellIcon size={20} />}
            label="Low Power"
            active={state.lowPower}
            tone="green"
            onClick={() => update({ lowPower: !state.lowPower })}
          />
        </div>

        <div className="cc-row">
          <CircleButton
            icon={<FlashlightIcon size={20} />}
            label="Flashlight"
            active={flashlight}
            tone="gray"
            onClick={() => {
              setFlashlight((f) => !f);
              toast(flashlight ? 'Flashlight off' : 'Flashlight on');
            }}
          />
          <CircleButton icon={<TimerIcon size={20} />} label="Timer" onClick={() => openApp('clock', 'stopwatch')} />
          <CircleButton icon={<CalculatorIcon size={20} />} label="Calculator" onClick={() => openApp('calculator')} />
          <CircleButton
            icon={<CameraIcon size={20} />}
            label="Camera"
            onClick={() => toast('Camera is not included in this demo.')}
          />
        </div>
      </aside>
    </div>
  );
}
