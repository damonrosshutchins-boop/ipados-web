import { useEffect, useState } from 'react';
import { PhotoArt } from '../components/PhotoArt';
import { Slider } from '../components/ui';
import {
  HeartIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
  RepeatIcon,
  ShuffleIcon,
} from '../icons';

const SONGS = [
  { title: 'Midnight Drive', artist: 'Nova Lane', album: 'After Hours', duration: 222, art: 4 },
  { title: 'Golden Hour', artist: 'The Sunsets', album: 'Daylight', duration: 198, art: 0 },
  { title: 'Ocean Eyes', artist: 'Blue Harbor', album: 'Tidal', duration: 245, art: 1 },
  { title: 'Neon Skyline', artist: 'Kite Theory', album: 'City Lights', duration: 207, art: 11 },
  { title: 'Mountain Song', artist: 'Atlas & Ivy', album: 'Higher Ground', duration: 234, art: 2 },
  { title: 'Spring Bloom', artist: 'Petal Club', album: 'Garden', duration: 178, art: 8 },
  { title: 'Northern Lights', artist: 'Aurora Field', album: 'Polar', duration: 261, art: 6 },
  { title: 'Mirror Lake', artist: 'Still Water', album: 'Reflections', duration: 216, art: 7 },
];

function fmt(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function MusicApp() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [liked, setLiked] = useState<Record<number, boolean>>({ 0: true });
  const current = SONGS[index];

  const pickNext = (cur: number) => {
    if (shuffle) {
      let n = cur;
      if (SONGS.length > 1) {
        while (n === cur) n = Math.floor(Math.random() * SONGS.length);
      }
      return n;
    }
    return (cur + 1) % SONGS.length;
  };

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setProgress((p) => p + 1), 1000);
    return () => window.clearInterval(id);
  }, [playing]);

  useEffect(() => {
    if (progress < current.duration) return;
    if (repeat) {
      setProgress(0);
      return;
    }
    setIndex((i) => pickNext(i));
    setProgress(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, current.duration, repeat, shuffle]);

  const togglePlay = () => {
    if (!playing && progress >= current.duration) setProgress(0);
    setPlaying((p) => !p);
  };

  const next = () => {
    setIndex((i) => pickNext(i));
    setProgress(0);
    setPlaying(true);
  };

  const prev = () => {
    if (progress > 3) {
      setProgress(0);
    } else {
      setIndex((i) => (i - 1 + SONGS.length) % SONGS.length);
      setProgress(0);
    }
  };

  const selectSong = (i: number) => {
    setIndex(i);
    setProgress(0);
    setPlaying(true);
  };

  return (
    <div className="music-app">
      <div className="music-inner">
        <header className="music-head">
          <h1>Music</h1>
          <span className="music-sub">Simulated player · no audio</span>
        </header>

        <div className="music-layout">
          <section className="music-now" aria-label="Now playing">
            <div className="music-art">
              <PhotoArt style={current.art} />
            </div>
            <div className="music-now-meta">
              <div className="music-now-titles">
                <h2>{current.title}</h2>
                <p>
                  {current.artist} — {current.album}
                </p>
              </div>
              <button
                type="button"
                className={`music-like ${liked[index] ? 'active' : ''}`}
                onClick={() => setLiked((l) => ({ ...l, [index]: !l[index] }))}
                aria-label={liked[index] ? 'Unlike song' : 'Like song'}
                aria-pressed={!!liked[index]}
              >
                <HeartIcon size={20} filled={!!liked[index]} />
              </button>
            </div>

            <div className="music-progress-wrap">
              <Slider
                value={Math.min(progress, current.duration)}
                min={0}
                max={current.duration}
                step={1}
                onChange={(v) => setProgress(Math.round(v))}
                ariaLabel="Playback position"
                className="music-progress"
              />
              <div className="music-times">
                <span>{fmt(progress)}</span>
                <span>-{fmt(Math.max(0, current.duration - progress))}</span>
              </div>
            </div>

            <div className="music-controls">
              <button
                type="button"
                className={`music-ctl small ${shuffle ? 'active' : ''}`}
                onClick={() => setShuffle((s) => !s)}
                aria-label="Shuffle"
                aria-pressed={shuffle}
                title="Shuffle"
              >
                <ShuffleIcon size={18} />
              </button>
              <button type="button" className="music-ctl" onClick={prev} aria-label="Previous song" title="Previous">
                <PrevIcon size={24} />
              </button>
              <button
                type="button"
                className="music-ctl play"
                onClick={togglePlay}
                aria-label={playing ? 'Pause' : 'Play'}
                title={playing ? 'Pause' : 'Play'}
              >
                {playing ? <PauseIcon size={26} /> : <PlayIcon size={26} />}
              </button>
              <button type="button" className="music-ctl" onClick={next} aria-label="Next song" title="Next">
                <NextIcon size={24} />
              </button>
              <button
                type="button"
                className={`music-ctl small ${repeat ? 'active' : ''}`}
                onClick={() => setRepeat((r) => !r)}
                aria-label="Repeat"
                aria-pressed={repeat}
                title="Repeat"
              >
                <RepeatIcon size={18} />
              </button>
            </div>
          </section>

          <section className="music-upnext" aria-label="Up next">
            <div className="music-upnext-head">
              <h3>Up Next</h3>
              <span>
                {playing ? 'Playing' : 'Paused'} · {SONGS.length} songs
              </span>
            </div>
            <div className="music-list">
              {SONGS.map((song, i) => (
                <button
                  key={song.title}
                  type="button"
                  className={`music-row ${i === index ? 'current' : ''}`}
                  onClick={() => selectSong(i)}
                >
                  <span className="music-row-art">
                    <PhotoArt style={song.art} />
                  </span>
                  <span className="music-row-text">
                    <b>{song.title}</b>
                    <small>
                      {song.artist} · {song.album}
                    </small>
                  </span>
                  {i === index && playing ? (
                    <span className="music-eq" aria-label="Now playing">
                      <i />
                      <i />
                      <i />
                    </span>
                  ) : (
                    <span className="music-row-dur">{fmt(song.duration)}</span>
                  )}
                </button>
              ))}
            </div>
            <p className="music-note">
              Playback is simulated: progress moves while a song plays, but there is no sound. Album art is
              generated in the browser.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
