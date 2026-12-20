import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useOS } from '../state';
import { dateKey, formatTime, uid } from '../hooks';
import { CameraIcon, ImageIcon } from '../icons';
import type { Photo } from '../types';

type Status = 'starting' | 'live' | 'error';
type Facing = 'user' | 'environment';

const MAX_CAMERA_PHOTOS = 8;
const MAX_SIDE = 1024;
const MAX_FILE_MB = 20;
const JPEG_QUALITY = 0.78;
/* Total size of the saved camera photos, in base64 characters. Keeps browser storage safe. */
const MAX_CAMERA_CHARS = 1_900_000;
const BLOCKED_MSG =
  'Camera access is blocked. Allow camera access in your browser site settings, then tap Try Again.';

function stopStream(stream: MediaStream | null) {
  if (stream) stream.getTracks().forEach((t) => t.stop());
}

/** Draw a picture on a smaller canvas and return a JPEG data URL. */
function toJpeg(source: CanvasImageSource, sw: number, sh: number, mirror: boolean): string | null {
  if (!sw || !sh) return null;
  const scale = Math.min(1, MAX_SIDE / Math.max(sw, sh));
  const w = Math.max(1, Math.round(sw * scale));
  const h = Math.max(1, Math.round(sh * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  if (mirror) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(source, 0, 0, w, h);
  return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
}

/** Ask for the camera, but do not wait forever if the browser never answers. */
async function requestStream(constraints: MediaStreamConstraints): Promise<MediaStream> {
  const gum = navigator.mediaDevices.getUserMedia(constraints);
  let timer = 0;
  const timeout = new Promise<never>((_, reject) => {
    timer = window.setTimeout(() => {
      reject(new DOMException('The camera did not answer in time.', 'TimeoutError'));
    }, 12000);
  });
  try {
    const stream = await Promise.race([gum, timeout]);
    window.clearTimeout(timer);
    return stream;
  } catch (err) {
    window.clearTimeout(timer);
    /* If the camera answers late, stop it so the camera light turns off again. */
    gum.then(
      (late) => stopStream(late),
      () => undefined,
    );
    throw err;
  }
}

function FlipGlyph() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 12a8 8 0 0 1 13.7-5.6" />
      <path d="M18 3v4h-4" />
      <path d="M20 12a8 8 0 0 1-13.7 5.6" />
      <path d="M6 21v-4h4" />
    </svg>
  );
}

export function CameraApp() {
  const { state, update, toast, openApp } = useOS();
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const startingRef = useRef(0);
  const flashTimer = useRef<number | null>(null);
  /* Two saves can happen before React updates state.photos (for example two quick file picks). */
  const pendingPhotosRef = useRef<Photo[] | null>(null);
  const [status, setStatus] = useState<Status>('starting');
  const [errorMsg, setErrorMsg] = useState('');
  const [facing, setFacing] = useState<Facing>('user');
  const [videoInputs, setVideoInputs] = useState(0);
  const [flash, setFlash] = useState(false);

  const start = useCallback(async (mode: Facing) => {
    const token = ++startingRef.current;
    stopStream(streamRef.current);
    streamRef.current = null;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus('error');
      setErrorMsg(
        'This browser cannot open a camera. Use Choose Photo File to add a picture instead.',
      );
      return;
    }
    setStatus('starting');
    setErrorMsg('');
    let blocked = false;
    try {
      const perm = await navigator.permissions.query({
        name: 'camera',
      } as unknown as PermissionDescriptor);
      blocked = perm.state === 'denied';
    } catch {
      /* Some browsers do not report camera permission here. */
    }
    if (token !== startingRef.current) return;
    if (blocked) {
      setStatus('error');
      setErrorMsg(BLOCKED_MSG);
      return;
    }
    try {
      let stream: MediaStream;
      try {
        stream = await requestStream({
          video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 960 } },
          audio: false,
        });
      } catch (first) {
        const name = (first as DOMException)?.name;
        if (name === 'OverconstrainedError' || name === 'ConstraintNotSatisfiedError') {
          stream = await requestStream({ video: true, audio: false });
        } else {
          throw first;
        }
      }
      if (token !== startingRef.current) {
        stopStream(stream);
        return;
      }
      streamRef.current = stream;
      const v = videoRef.current;
      if (v) {
        v.srcObject = stream;
        try {
          await v.play();
        } catch {
          /* The preview starts on the next tap. */
        }
      }
      setStatus('live');
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        if (token === startingRef.current) {
          setVideoInputs(devices.filter((d) => d.kind === 'videoinput').length);
        }
      } catch {
        /* Device names are optional. */
      }
    } catch (err) {
      if (token !== startingRef.current) return;
      const name = (err as DOMException)?.name ?? '';
      let message = 'The camera could not start. Tap Try Again, or use Choose Photo File instead.';
      if (name === 'NotAllowedError' || name === 'SecurityError' || name === 'PermissionDeniedError') {
        message = BLOCKED_MSG;
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        message =
          'No camera was found on this device. Connect a camera, or use Choose Photo File instead.';
      } else if (name === 'NotReadableError' || name === 'TrackStartError') {
        message = 'The camera is busy in another app. Close that app, then tap Try Again.';
      } else if (name === 'TimeoutError') {
        message =
          'The camera is not answering. If your browser asked for permission, choose Allow. Then tap Try Again.';
      }
      setStatus('error');
      setErrorMsg(message);
    }
  }, []);

  useEffect(() => {
    void start('user');
    return () => {
      startingRef.current += 1;
      stopStream(streamRef.current);
      streamRef.current = null;
      if (flashTimer.current) window.clearTimeout(flashTimer.current);
    };
  }, [start]);

  const flashOnce = () => {
    setFlash(true);
    if (flashTimer.current) window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => {
      setFlash(false);
      flashTimer.current = null;
    }, 220);
  };

  useEffect(() => {
    pendingPhotosRef.current = null;
  }, [state.photos]);

  const savePhoto = (dataUrl: string) => {
    const now = new Date();
    const photo: Photo = {
      id: uid('cam'),
      style: 0,
      title: `Camera Photo ${formatTime(now, state.hour24)}`,
      favorite: false,
      date: dateKey(now),
      src: dataUrl,
    };
    /* Keep at most 8 camera photos and stay inside the browser storage limit. */
    const base = pendingPhotosRef.current ?? state.photos;
    const dropIds = new Set<string>();
    let used = dataUrl.length;
    let kept = 1;
    let full = false;
    for (const p of base) {
      if (!p.src) continue;
      if (!full && kept < MAX_CAMERA_PHOTOS && used + p.src.length <= MAX_CAMERA_CHARS) {
        used += p.src.length;
        kept += 1;
      } else {
        full = true;
        dropIds.add(p.id);
      }
    }
    pendingPhotosRef.current = [photo, ...base.filter((p) => !dropIds.has(p.id))];
    update((s) => ({
      photos: [photo, ...s.photos.filter((p) => p.id !== photo.id && !dropIds.has(p.id))],
    }));
    toast(
      dropIds.size > 0
        ? 'Photo saved to Photos. Older camera photos were removed to make room.'
        : 'Photo saved to Photos',
    );
  };

  const takePhoto = () => {
    const v = videoRef.current;
    if (status !== 'live' || !v) return;
    if (!v.videoWidth || !v.videoHeight) {
      toast('The camera is still starting. Try again in a moment.');
      return;
    }
    const url = toJpeg(v, v.videoWidth, v.videoHeight, facing === 'user');
    if (!url) {
      toast('Could not save the photo.');
      return;
    }
    flashOnce();
    savePhoto(url);
  };

  const flip = () => {
    const next: Facing = facing === 'user' ? 'environment' : 'user';
    setFacing(next);
    void start(next);
  };

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast('Choose an image file.');
      return;
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      toast(`That file is too large. Choose an image under ${MAX_FILE_MB} MB.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const url = toJpeg(img, img.naturalWidth, img.naturalHeight, false);
        if (!url) {
          toast('Could not read that image.');
          return;
        }
        flashOnce();
        savePhoto(url);
      };
      img.onerror = () => toast('Could not read that image.');
      img.src = String(reader.result);
    };
    reader.onerror = () => toast('Could not read that file.');
    reader.readAsDataURL(file);
  };

  const latest = state.photos.find((p) => !!p.src) ?? null;
  const live = status === 'live';

  return (
    <div className="camera-app">
      <div className="camera-stage">
        <video
          ref={videoRef}
          className={`camera-video ${facing === 'user' ? 'mirror' : ''} ${live ? 'on' : ''}`}
          playsInline
          muted
          autoPlay
          onClick={() => {
            videoRef.current?.play().catch(() => undefined);
          }}
          aria-label="Camera preview"
        />
        <div className={`camera-flash ${flash ? 'on' : ''}`} aria-hidden="true" />

        <div className="camera-top">
          <span className="camera-mode">PHOTO</span>
          {live && (
            <span className="camera-live">
              <span className="camera-live-dot" aria-hidden="true" />
              Live view
            </span>
          )}
        </div>

        {status === 'starting' && (
          <div className="camera-overlay" role="status">
            <div className="camera-spinner" aria-hidden="true" />
            <p>Starting camera…</p>
            <p className="camera-hint">If your browser asks to use the camera, choose Allow.</p>
          </div>
        )}

        {status === 'error' && (
          <div className="camera-overlay" role="alert">
            <div className="camera-overlay-icon" aria-hidden="true">
              <CameraIcon size={34} />
            </div>
            <h2>Camera Unavailable</h2>
            <p>{errorMsg}</p>
            <div className="camera-overlay-actions">
              <button type="button" className="btn primary" onClick={() => void start(facing)}>
                Try Again
              </button>
              <button
                type="button"
                className="btn ghost"
                onClick={() => fileRef.current?.click()}
              >
                Choose Photo File
              </button>
            </div>
            <p className="camera-hint">Photos you add stay in this browser, in the Photos app.</p>
          </div>
        )}

        <div className="camera-bottom">
          <button
            type="button"
            className="camera-thumb"
            onClick={() => openApp('photos')}
            aria-label="Open Photos"
            title="Open Photos"
          >
            {latest ? (
              <img src={latest.src} alt="" />
            ) : (
              <span className="camera-thumb-empty" aria-hidden="true">
                <ImageIcon size={20} />
              </span>
            )}
          </button>
          <button
            type="button"
            className="camera-shutter"
            onClick={takePhoto}
            disabled={!live}
            aria-label="Take photo"
            title="Take photo"
          >
            <span />
          </button>
          {videoInputs > 1 ? (
            <button
              type="button"
              className="camera-flip"
              onClick={flip}
              aria-label="Flip camera"
              title="Flip camera"
            >
              <FlipGlyph />
            </button>
          ) : (
            <span className="camera-flip-spacer" aria-hidden="true" />
          )}
        </div>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="camera-file"
        onChange={onFile}
        tabIndex={-1}
        aria-label="Choose a photo file"
      />
    </div>
  );
}
