import { useCallback, useEffect, useRef, useState } from 'react';
import { useI18n } from '../../i18n/I18n';
import { prefersReducedMotion } from '../../hooks/useReveal';
import { CaptionGlyph, PlayGlyph, ReplayGlyph, SoundGlyph } from '../Icons';
import './commercial.css';

/* The approved MURALIZE commercial, presented as the opening of the site.
   - The film itself is untouched (see scripts/encode-commercial.mjs).
   - Muted autoplay where allowed; never autoplays sound; no autoplay with reduced motion.
   - The stage around the film samples its edge colours, so the page takes on
     the colour of each scene and the frame dissolves into the website.
   - Subtitles (translations of the on-screen text) render below the frame,
     never over the artwork. */

const DURATION = 51.6;
const BLUE = '#8FAFE0';

function luminance(r: number, g: number, b: number) {
  const f = (c: number) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function Commercial() {
  const { t, lang } = useI18n();
  const f = t.film;
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const userStarted = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [ended, setEnded] = useState(false);
  const [time, setTime] = useState(0);
  const [subs, setSubs] = useState(lang === 'ar');
  const [src] = useState(() => {
    const px = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2);
    return px < 1500 ? '720' : '1080';
  });
  const reduced = prefersReducedMotion();

  // Arabic visitors get Arabic subtitles by default; English on-screen text needs none.
  useEffect(() => { setSubs(lang === 'ar'); }, [lang]);

  const sample = useCallback(() => {
    const v = videoRef.current, stage = stageRef.current;
    if (!v || !stage || v.readyState < 2) return;
    if (!canvasRef.current) { canvasRef.current = document.createElement('canvas'); canvasRef.current.width = 24; canvasRef.current.height = 14; }
    const ctx = canvasRef.current.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    try {
      ctx.drawImage(v, 0, 0, 24, 14);
      const px = (x: number, y: number) => ctx.getImageData(x, y, 1, 1).data;
      const avg = (pts: [number, number][]) => {
        const s = [0, 0, 0];
        pts.forEach(([x, y]) => { const d = px(x, y); s[0] += d[0]; s[1] += d[1]; s[2] += d[2]; });
        return s.map((c) => Math.round(c / pts.length)) as [number, number, number];
      };
      const top = avg([[0, 0], [1, 0], [22, 0], [23, 0]]);
      const bot = avg([[0, 13], [1, 13], [22, 13], [23, 13]]);
      stage.style.setProperty('--stage-top', `rgb(${top.join(',')})`);
      stage.style.setProperty('--stage-bottom', `rgb(${bot.join(',')})`);
      stage.dataset.tone = luminance(...bot) > 0.3 ? 'light' : 'dark';
      stage.dataset.toneTop = luminance(...top) > 0.3 ? 'light' : 'dark';
    } catch { /* cross-origin or not ready: keep the last colours */ }
  }, []);

  // Sample colours while playing (once per ~200ms of video).
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    let handle = 0, last = 0, stop = false;
    const tick = (now: number) => {
      if (stop) return;
      if (now - last > 180) { sample(); last = now; }
      handle = requestAnimationFrame(tick);
    };
    if (playing) handle = requestAnimationFrame(tick);
    return () => { stop = true; cancelAnimationFrame(handle); };
  }, [playing, sample]);

  // Muted autoplay, unless the visitor prefers reduced motion.
  useEffect(() => {
    const v = videoRef.current;
    if (!v || reduced) return;
    v.muted = true;
    const p = v.play();
    if (p) p.catch(() => setPlaying(false));
  }, [reduced]);

  // Pause muted playback while the film is off screen; resume when it returns.
  useEffect(() => {
    const v = videoRef.current, stage = stageRef.current;
    if (!v || !stage || !('IntersectionObserver' in window)) return;
    let pausedByScroll = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && !v.paused && v.muted) { v.pause(); pausedByScroll = true; }
      else if (e.isIntersecting && pausedByScroll && !v.ended) { pausedByScroll = false; v.play().catch(() => {}); }
    }, { threshold: 0.25 });
    io.observe(stage);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    const v = videoRef.current; if (!v) return;
    userStarted.current = true;
    if (v.paused || v.ended) { if (v.ended) v.currentTime = 0; v.play().catch(() => {}); } else v.pause();
  };
  const toggleSound = () => {
    const v = videoRef.current; if (!v) return;
    v.muted = !v.muted; setMuted(v.muted);
    if (!v.muted && v.paused) { if (v.ended) v.currentTime = 0; v.play().catch(() => {}); }
  };
  const replay = () => {
    const v = videoRef.current; if (!v) return;
    v.currentTime = 0; v.play().catch(() => {});
  };
  const seek = (s: number) => {
    const v = videoRef.current; if (!v) return;
    v.currentTime = s; if (v.paused) v.play().catch(() => {});
  };

  const cue = f.cues.find((c) => time >= c.start && time < c.end);
  const chapterIdx = f.chapters.reduce((acc, c, i) => (time >= c.t ? i : acc), 0);
  const progress = Math.min(1, time / DURATION);

  return (
    <div className="film" ref={stageRef} data-tone="light" data-tone-top="light" style={{ ['--stage-top' as string]: BLUE, ['--stage-bottom' as string]: BLUE }}>
      <div className="film__top">
        <span className="label">{f.label} · {f.duration}</span>
        <span className="label film__chapter" aria-hidden="true">
          {String(chapterIdx + 1).padStart(2, '0')} / {String(f.chapters.length).padStart(2, '0')} — {f.chapters[chapterIdx].label}
        </span>
      </div>

      <div className="film__frame">
        <video
          ref={videoRef}
          className="film__video"
          playsInline
          muted
          preload={reduced ? 'none' : 'auto'}
          poster="/media/commercial-poster.webp"
          width={1920}
          height={1080}
          aria-label={f.title}
          onPlay={() => { setPlaying(true); setEnded(false); }}
          onPause={() => setPlaying(false)}
          onEnded={() => { setPlaying(false); setEnded(true); sample(); }}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onSeeked={sample}
          onLoadedData={sample}
          onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
          onClick={toggle}
        >
          <source src={`/media/muralize-commercial-${src}.webm`} type='video/webm; codecs="vp9, opus"' />
          <source src={`/media/muralize-commercial-${src}.mp4`} type="video/mp4" />
        </video>
        {!playing && (
          <button type="button" className="film__big-play" onClick={toggle} aria-label={ended ? f.replay : f.play}>
            {ended ? <ReplayGlyph /> : <PlayGlyph playing={false} />}
          </button>
        )}
      </div>

      <div className="film__bottom">
        <p className="film__subtitle" aria-live="off" lang={lang}>
          {subs && cue ? <span>{cue.text}</span> : null}
        </p>

        <div className="film__progress" aria-hidden="true">
          <span className="film__bar" style={{ transform: `scaleX(${progress})` }} />
          {f.chapters.map((c) => <span key={c.t} className="film__tick" style={{ insetInlineStart: `${(c.t / DURATION) * 100}%` }} />)}
        </div>

        <div className="film__controls">
          <div className="film__group">
            <button type="button" onClick={toggle} aria-pressed={playing}>
              <PlayGlyph playing={playing} /><span>{playing ? f.pause : ended ? f.replay : f.play}</span>
            </button>
            <button type="button" onClick={toggleSound} aria-pressed={!muted}>
              <SoundGlyph on={!muted} /><span>{muted ? f.soundOn : f.soundOff}</span>
            </button>
            <button type="button" onClick={replay} aria-label={f.replay}>
              <ReplayGlyph /><span className="hide-narrow" aria-hidden="true">{f.replay}</span>
            </button>
          </div>
          <div className="film__group">
            <button type="button" onClick={() => setSubs((s) => !s)} aria-pressed={subs}>
              <CaptionGlyph /><span>{subs ? f.subtitlesOff : f.subtitlesOn}</span>
            </button>
            <button type="button" onClick={() => dialogRef.current?.showModal()} aria-haspopup="dialog">
              <span>{f.transcript}</span>
            </button>
          </div>
        </div>

        <ol className="film__chapters" aria-label={f.chaptersLabel}>
          {f.chapters.map((c, i) => (
            <li key={c.t}>
              <button type="button" onClick={() => seek(c.t)} aria-current={i === chapterIdx && (playing || time > 0) ? 'true' : undefined}>
                <span className="film__chapter-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="visually-hidden">{f.jumpTo} </span>{c.label}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <dialog ref={dialogRef} className="film__dialog" aria-labelledby="film-transcript-title" onClick={(e) => { if (e.target === dialogRef.current) dialogRef.current?.close(); }}>
        <div className="film__dialog-inner">
          <div className="film__dialog-head">
            <h2 id="film-transcript-title" className="serif serif--m">{f.transcriptTitle}</h2>
            <button type="button" className="btn btn--ghost btn--small" onClick={() => dialogRef.current?.close()}>{f.closeTranscript}</button>
          </div>
          <p className="muted">{f.transcriptIntro}</p>
          <ol className="film__transcript">
            {f.transcriptItems.map((it) => (
              <li key={it.t}><span className="film__ts" dir="ltr">{it.t}</span><span>{it.text}</span></li>
            ))}
          </ol>
        </div>
      </dialog>
    </div>
  );
}
