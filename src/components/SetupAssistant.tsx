import { useState } from 'react';
import { useOS } from '../state';
import type { ThemeMode } from '../types';
import { wallpaperCss } from '../wallpapers';
import { SignInForm } from './SignInForm';
import { PasscodePad } from './PasscodePad';
import {
  CheckIcon,
  ChevronLeftIcon,
  LockIcon,
  WifiIcon,
} from '../icons';

const STEP_COUNT = 8;

const LANGUAGES = [
  { name: 'English', label: 'English' },
  { name: 'Spanish', label: 'Español' },
  { name: 'French', label: 'Français' },
  { name: 'German', label: 'Deutsch' },
  { name: 'Italian', label: 'Italiano' },
  { name: 'Chinese (Simplified)', label: '简体中文' },
  { name: 'Japanese', label: '日本語' },
  { name: 'Korean', label: '한국어' },
  { name: 'Portuguese', label: 'Português' },
];

const REGIONS = [
  'United States',
  'United Kingdom',
  'Canada',
  'Australia',
  'Germany',
  'France',
  'Japan',
  'South Korea',
  'Brazil',
  'India',
];

const SETUP_NETWORKS = [
  { ssid: 'Home Wi-Fi', secured: true },
  { ssid: 'Cafe Guest', secured: false },
  { ssid: 'Library Public', secured: false },
  { ssid: 'Neighbor 5G', secured: true },
  { ssid: 'iPhone Hotspot', secured: true },
];

const TRANSFER_OPTIONS = [
  { id: 'icloud', title: 'From iCloud Backup', desc: 'Restore apps and data from your iCloud backup.' },
  { id: 'ipad', title: 'From Another iPad', desc: 'Bring your data from a nearby iPad.' },
  { id: 'android', title: 'From Android', desc: 'Move your data from an Android device.' },
  { id: 'none', title: "Don't Transfer Anything", desc: 'Set up as a new iPad.' },
];

const APPEARANCE_OPTIONS: Array<{ value: ThemeMode; title: string; desc: string }> = [
  { value: 'light', title: 'Light', desc: 'Light backgrounds with dark text.' },
  { value: 'dark', title: 'Dark', desc: 'Dark backgrounds with light text.' },
  { value: 'auto', title: 'Automatic', desc: 'Follows your device setting.' },
];

const TERMS_PARAGRAPHS = [
  'Welcome to iPadOS Web. This is a fan-made simulation of an iPad home screen, built with React and running in your browser. It is not affiliated with, endorsed by, or connected to Apple Inc. iPadOS, iPad, Safari, and Apple Account are names of Apple Inc.',
  'This demo does not contact Apple. The Apple Account sign-in is a mock form. Safari and Maps load real third-party sites when you open them. Camera uses your device camera only after you allow it. The Messages live chat sends your chat name and messages to a free public test broker so other visitors can read them. Your email, name, notes, events, demo chats, reminders, drawings, settings, and other data are saved only in this browser using local storage. Your password is never saved.',
  'Most apps in this demo use sample data. Weather data is sample data. Music playback is simulated. Notes, calendar events, photos, demo chat messages, reminders, drawings, and settings are stored on this device only. Clearing your browser data or using "Erase All Content and Settings" removes them. Live chat messages are not stored on this device.',
  'The demo is provided "as is", without warranties of any kind. To continue, tick the box below to show that you agree to these terms for this demo.',
];

export function SetupAssistant() {
  const { state, update, finishSetup } = useOS();
  const [step, setStep] = useState(0);
  const [language, setLanguage] = useState(state.language);
  const [region, setRegion] = useState(state.region);
  const [wifiSelection, setWifiSelection] = useState<string | null>(state.wifiNetwork);
  const [pending, setPending] = useState<string | null>(null);
  const [wifiPass, setWifiPass] = useState('');
  const [wifiError, setWifiError] = useState('');
  const [transfer, setTransfer] = useState('none');
  const [agreed, setAgreed] = useState(false);
  const [passStage, setPassStage] = useState<'choose' | 'enter' | 'confirm' | 'done'>('choose');
  const [firstCode, setFirstCode] = useState('');
  const [passError, setPassError] = useState('');
  const [passReset, setPassReset] = useState(0);

  const connect = (ssid: string) => {
    setWifiSelection(ssid);
    setPending(null);
    setWifiError('');
    update({ wifi: true, wifiNetwork: ssid });
  };

  const selectNetwork = (ssid: string, secured: boolean) => {
    if (wifiSelection === ssid) return;
    if (secured) {
      setPending(ssid);
      setWifiPass('');
      setWifiError('');
    } else {
      connect(ssid);
    }
  };

  const joinPending = () => {
    if (!pending) return;
    if (wifiPass.length < 4) {
      setWifiError('Enter the Wi-Fi password (4 or more characters).');
      return;
    }
    connect(pending);
  };

  const handleBack = () => {
    if (step === 0) return;
    if (step === 6 && (passStage === 'enter' || passStage === 'confirm')) {
      setPassStage('choose');
      setPassError('');
      setFirstCode('');
      return;
    }
    if (step === 6 && passStage === 'done') {
      setPassStage('choose');
      return;
    }
    setStep((s) => Math.max(0, s - 1));
  };

  const next = () => {
    if (step === 0) update({ language, region });
    if (step === 7) {
      finishSetup();
      return;
    }
    setStep((s) => Math.min(7, s + 1));
  };

  const hideFooter = step === 6 && passStage !== 'done';
  const canContinue = !(step === 4 && !agreed);
  const displayName = state.account.signedIn && state.account.name ? state.account.name : 'there';
  const appearanceLabel =
    state.theme === 'light' ? 'Light' : state.theme === 'dark' ? 'Dark' : 'Automatic';

  return (
    <div className="setup-screen">
      <div className="setup-bg" style={{ background: wallpaperCss('sequoia') }} aria-hidden="true" />

      <div className="setup-top">
        {step > 0 ? (
          <button type="button" className="setup-back" onClick={handleBack}>
            <ChevronLeftIcon size={18} />
            <span>Back</span>
          </button>
        ) : (
          <span className="setup-back-placeholder" />
        )}
        <div className="setup-dots" aria-hidden="true">
          {Array.from({ length: STEP_COUNT }).map((_, i) => (
            <span key={i} className={i === step ? 'active' : i < step ? 'done' : ''} />
          ))}
        </div>
        <span className="setup-step-label">
          Step {step + 1} of {STEP_COUNT}
        </span>
      </div>

      <div className={`setup-body step-${step}`}>
        {step === 0 && (
          <div className="setup-step hello-step">
            <h1 className="hello-title">Hello</h1>
            <p className="setup-lead">Select your language and region to get started.</p>
            <div className="lang-grid">
              {LANGUAGES.map((l) => (
                <button
                  key={l.name}
                  type="button"
                  className={`lang-option ${language === l.name ? 'selected' : ''}`}
                  onClick={() => setLanguage(l.name)}
                >
                  <span className="lang-native">{l.label}</span>
                  <span className="lang-en">{l.name}</span>
                  {language === l.name && <CheckIcon size={16} />}
                </button>
              ))}
            </div>
            <label className="field setup-region">
              <span>Region</span>
              <select value={region} onChange={(e) => setRegion(e.target.value)}>
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
            <p className="fine-print">Demo screens stay in English. You can change these later in Settings.</p>
          </div>
        )}

        {step === 1 && (
          <div className="setup-step">
            <h2 className="setup-title">Set Up Wi-Fi</h2>
            <p className="setup-lead">Choose a Wi-Fi network to connect to.</p>
            <div className="wifi-list setup-wifi-list">
              {SETUP_NETWORKS.map((net) => {
                const connected = wifiSelection === net.ssid && state.wifi;
                return (
                  <div key={net.ssid} className="wifi-item-wrap">
                    <button
                      type="button"
                      className={`wifi-item ${connected ? 'connected' : ''}`}
                      onClick={() => selectNetwork(net.ssid, net.secured)}
                    >
                      <WifiIcon size={20} />
                      <span className="wifi-name">{net.ssid}</span>
                      {connected ? (
                        <span className="wifi-check">
                          <CheckIcon size={15} /> Connected
                        </span>
                      ) : net.secured ? (
                        <LockIcon size={15} />
                      ) : (
                        <span className="wifi-open">Open</span>
                      )}
                    </button>
                    {pending === net.ssid && !connected && (
                      <form
                        className="wifi-join"
                        onSubmit={(e) => {
                          e.preventDefault();
                          joinPending();
                        }}
                      >
                        <input
                          autoFocus
                          type="password"
                          value={wifiPass}
                          onChange={(e) => {
                            setWifiPass(e.target.value);
                            setWifiError('');
                          }}
                          placeholder={`Password for ${net.ssid}`}
                          aria-label={`Password for ${net.ssid}`}
                        />
                        <button type="submit" className="btn primary small">
                          Join
                        </button>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
            {wifiError && <div className="form-error">{wifiError}</div>}
            <p className="fine-print">Demo only: any password with 4 or more characters works. No real network is used.</p>
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                setWifiSelection(null);
                setPending(null);
                update({ wifi: false, wifiNetwork: null });
                setStep(2);
              }}
            >
              Continue without Wi-Fi
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="setup-step">
            <h2 className="setup-title">Transfer Your Apps &amp; Data</h2>
            <p className="setup-lead">If you have another device, you can move your data to this iPad.</p>
            <div className="option-list">
              {TRANSFER_OPTIONS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`option-row ${transfer === o.id ? 'selected' : ''}`}
                  onClick={() => setTransfer(o.id)}
                >
                  <span className={`option-radio ${transfer === o.id ? 'checked' : ''}`} />
                  <span className="option-text">
                    <b>{o.title}</b>
                    <small>{o.desc}</small>
                  </span>
                </button>
              ))}
            </div>
            <p className="fine-print">Demo only: no data is transferred. Every option simply continues setup.</p>
          </div>
        )}

        {step === 3 && (
          <div className="setup-step">
            <h2 className="setup-title">Sign in with your Apple Account</h2>
            <p className="setup-lead">
              Use your Apple Account for iCloud, the App Store, and more. You can also skip this step and
              sign in later in Settings.
            </p>
            <SignInForm
              submitLabel="Sign In"
              onDone={(acc) => {
                update({ account: { signedIn: true, name: acc.name, email: acc.email } });
                setStep(4);
              }}
              onSkip={() => {
                update({ account: { signedIn: false, name: '', email: '' } });
                setStep(4);
              }}
            />
          </div>
        )}

        {step === 4 && (
          <div className="setup-step">
            <h2 className="setup-title">Terms and Conditions</h2>
            <div className="terms-box" tabIndex={0}>
              {TERMS_PARAGRAPHS.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <button
              type="button"
              role="checkbox"
              aria-checked={agreed}
              className={`agree-row ${agreed ? 'checked' : ''}`}
              onClick={() => setAgreed((a) => !a)}
            >
              <span className="agree-box">{agreed && <CheckIcon size={14} />}</span>
              <span>I agree to the Terms and Conditions for this demo.</span>
            </button>
          </div>
        )}

        {step === 5 && (
          <div className="setup-step">
            <h2 className="setup-title">Choose Your Look</h2>
            <p className="setup-lead">Pick a light or dark appearance. You can change it any time in Settings.</p>
            <div className="appearance-grid">
              {APPEARANCE_OPTIONS.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  className={`appearance-card ${state.theme === o.value ? 'selected' : ''}`}
                  onClick={() => update({ theme: o.value })}
                >
                  <div className={`appearance-preview preview-${o.value}`}>
                    <span className="pv-status" />
                    <span className="pv-widget" />
                    <span className="pv-dock" />
                  </div>
                  <b>{o.title}</b>
                  <small>{o.desc}</small>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="setup-step center-step">
            {passStage === 'choose' && (
              <>
                <div className="setup-icon-badge">
                  <LockIcon size={26} />
                </div>
                <h2 className="setup-title">Passcode</h2>
                <p className="setup-lead">
                  A passcode keeps your iPad secure. You can set one now or add it later in Settings.
                </p>
                <div className="option-list narrow">
                  <button
                    type="button"
                    className="option-row"
                    onClick={() => {
                      setPassStage('enter');
                      setPassError('');
                      setPassReset((k) => k + 1);
                      setFirstCode('');
                    }}
                  >
                    <span className="option-radio" />
                    <span className="option-text">
                      <b>Set a 4-Digit Passcode</b>
                      <small>You will use it to unlock the iPad.</small>
                    </span>
                  </button>
                  <button
                    type="button"
                    className="option-row"
                    onClick={() => {
                      update({ passcode: null });
                      setPassStage('choose');
                      setStep(7);
                    }}
                  >
                    <span className="option-radio" />
                    <span className="option-text">
                      <b>Use Passcode Later</b>
                      <small>Continue without a passcode for now.</small>
                    </span>
                  </button>
                </div>
              </>
            )}

            {(passStage === 'enter' || passStage === 'confirm') && (
              <PasscodePad
                title={passStage === 'enter' ? 'Create a Passcode' : 'Confirm Passcode'}
                subtitle={passStage === 'enter' ? 'Enter a new 4-digit passcode.' : 'Enter the same passcode again.'}
                error={passError}
                resetKey={passReset}
                length={4}
                onCancel={() => {
                  setPassStage('choose');
                  setPassError('');
                  setFirstCode('');
                }}
                cancelLabel="Back"
                onComplete={(code) => {
                  if (passStage === 'enter') {
                    setFirstCode(code);
                    setPassStage('confirm');
                    setPassError('');
                    setPassReset((k) => k + 1);
                  } else if (code === firstCode) {
                    update({ passcode: code });
                    setPassStage('done');
                    setPassError('');
                  } else {
                    setPassError('Passcodes did not match. Try again.');
                    setPassReset((k) => k + 1);
                  }
                }}
              />
            )}

            {passStage === 'done' && (
              <>
                <div className="setup-success">
                  <CheckIcon size={30} />
                </div>
                <h2 className="setup-title">Passcode Set</h2>
                <p className="setup-lead">
                  Your 4-digit passcode is now needed to unlock the iPad. You can change or remove it in
                  Settings.
                </p>
              </>
            )}
          </div>
        )}

        {step === 7 && (
          <div className="setup-step center-step">
            <div className="setup-success welcome-mark">
              <CheckIcon size={30} />
            </div>
            <h2 className="setup-title">Welcome to iPad, {displayName}</h2>
            <p className="setup-lead">Your iPad is ready. Here is a quick look at what you set up.</p>
            <div className="summary-card">
              <div className="summary-row">
                <span>Apple Account</span>
                <b>{state.account.signedIn ? state.account.email : 'Not signed in'}</b>
              </div>
              <div className="summary-row">
                <span>Wi-Fi</span>
                <b>{state.wifi && state.wifiNetwork ? state.wifiNetwork : 'Off'}</b>
              </div>
              <div className="summary-row">
                <span>Appearance</span>
                <b>{appearanceLabel}</b>
              </div>
              <div className="summary-row">
                <span>Passcode</span>
                <b>{state.passcode ? 'On (4 digits)' : 'Off'}</b>
              </div>
            </div>
            <div className="tips-list">
              <div className="tip">
                <b>Control Center</b>
                <span>Click the top-right corner of the status bar.</span>
              </div>
              <div className="tip">
                <b>Notification Center</b>
                <span>Click the top-left corner of the status bar.</span>
              </div>
              <div className="tip">
                <b>Multitasking</b>
                <span>Drag up from the bottom bar to see open apps. Tap ••• in an app for Split View.</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {!hideFooter && (
        <div className="setup-footer">
          <button type="button" className="btn primary setup-continue" disabled={!canContinue} onClick={next}>
            {step === 7 ? 'Start Using iPad' : 'Continue'}
          </button>
          <p className="setup-disclaimer">Fan-made demo. Not affiliated with Apple.</p>
        </div>
      )}
    </div>
  );
}
