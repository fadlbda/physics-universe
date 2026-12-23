'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FastForward,
  Maximize,
  Pause,
  Play,
  Rewind,
  Settings,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatDuration } from '@/lib/format';
import { useApp } from './AppProvider';

export interface SmartVideoProps {
  lessonId: string;
  videoId: string;
  provider: string;
  sourceUrl: string;
  sourcesJson: string;
  thumbnailUrl?: string | null;
  captionsUrl?: string | null;
  initialPositionSec?: number;
  seekRequest?: { sec: number; nonce: number } | null;
  onTimeChange?: (sec: number) => void;
  onProgressSaved?: (posSec: number, durSec: number, completed: boolean) => void;
}

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

export function SmartVideoPlayer({
  lessonId,
  videoId,
  provider,
  sourceUrl,
  sourcesJson,
  thumbnailUrl,
  captionsUrl,
  initialPositionSec = 0,
  seekRequest = null,
  onTimeChange,
  onProgressSaved,
}: SmartVideoProps) {
  const { prefs } = useApp();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewIncrementedRef = useRef(false);
  const lastSavedRef = useRef(0);

  useEffect(() => {
    if (!seekRequest || !videoRef.current) return;
    const v = videoRef.current;
    v.currentTime = Math.max(0, seekRequest.sec);
    setCurrentTime(seekRequest.sec);
    v.play().catch(() => {});
  }, [seekRequest]);

  const parsedSources = useMemo(() => {
    try {
      const obj = JSON.parse(sourcesJson || '{}') as Record<string, string>;
      return obj;
    } catch {
      return {};
    }
  }, [sourcesJson]);

  const qualityOptions = useMemo(() => {
    const keys = Object.keys(parsedSources).filter((k) => ['360p', '480p', '720p', '1080p'].includes(k));
    return keys.length > 0 ? keys : ['720p'];
  }, [parsedSources]);

  const [quality, setQuality] = useState<string>(
    qualityOptions.includes(prefs.defaultVideoQuality)
      ? prefs.defaultVideoQuality
      : qualityOptions.includes('1080p')
        ? '1080p'
        : qualityOptions[0] || '720p'
  );
  const [speed, setSpeed] = useState(prefs.defaultPlaybackRate || 1);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(Boolean(captionsUrl));
  const [currentTime, setCurrentTime] = useState(initialPositionSec);
  const [duration, setDuration] = useState(0);
  const [resumedBanner, setResumedBanner] = useState(initialPositionSec > 2);

  useEffect(() => {
    if (qualityOptions.includes(prefs.defaultVideoQuality)) {
      setQuality(prefs.defaultVideoQuality);
    }
  }, [prefs.defaultVideoQuality, qualityOptions]);

  useEffect(() => {
    setSpeed(prefs.defaultPlaybackRate);
    if (videoRef.current) {
      videoRef.current.playbackRate = prefs.defaultPlaybackRate;
    }
  }, [prefs.defaultPlaybackRate]);

  const isEmbed = provider === 'YOUTUBE' || provider === 'VIMEO';

  const activeSrc = useMemo(() => {
    if (provider === 'HLS' || sourceUrl.endsWith('.m3u8')) {
      return sourceUrl;
    }
    if (provider === 'EXTERNAL' && /^https?:\/\//i.test(sourceUrl)) {
      return parsedSources[quality] || sourceUrl;
    }
    return `/api/stream/${videoId}?quality=${encodeURIComponent(quality)}`;
  }, [provider, sourceUrl, parsedSources, quality, videoId]);

  const saveProgress = useCallback(
    async (pos: number, dur: number, incView = false) => {
      try {
        const res = await fetch('/api/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            lessonId,
            positionSec: Math.floor(pos),
            durationSec: Math.floor(dur || 0),
            incrementView: incView,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.progress && onProgressSaved) {
            onProgressSaved(data.progress.positionSec, data.progress.durationSec, data.progress.completed);
          }
        }
      } catch {
        // Silent retry on next tick
      }
    },
    [lessonId, onProgressSaved]
  );

  // Attach HLS.js if source is .m3u8
  useEffect(() => {
    const video = videoRef.current;
    if (!video || isEmbed) return;

    let hlsInstance: { destroy: () => void } | null = null;
    const isHls = provider === 'HLS' || activeSrc.endsWith('.m3u8');

    if (isHls) {
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = activeSrc;
      } else {
        import('hls.js').then(({ default: Hls }) => {
          if (Hls.isSupported() && videoRef.current) {
            const hls = new Hls();
            hls.loadSource(activeSrc);
            hls.attachMedia(videoRef.current);
            hlsInstance = hls;
          }
        });
      }
    } else {
      const resumeAt = video.currentTime > 0 ? video.currentTime : initialPositionSec;
      const wasPlaying = !video.paused;
      video.src = activeSrc;
      video.load();
      video.addEventListener(
        'loadedmetadata',
        () => {
          if (resumeAt > 0 && resumeAt < (video.duration || 99999)) {
            video.currentTime = resumeAt;
          }
          video.playbackRate = speed;
          if (wasPlaying) {
            video.play().catch(() => {});
          }
        },
        { once: true }
      );
    }

    return () => {
      hlsInstance?.destroy();
    };
  }, [activeSrc, provider, isEmbed, initialPositionSec, speed]);

  // Caption track sync
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !video.textTracks || video.textTracks.length === 0) return;
    for (let i = 0; i < video.textTracks.length; i++) {
      video.textTracks[i].mode = captionsOn ? 'showing' : 'hidden';
    }
  }, [captionsOn]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  };

  const skip = (delta: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.max(0, Math.min(v.duration || 0, v.currentTime + delta));
  };

  const changeSpeed = (newSpeed: number) => {
    setSpeed(newSpeed);
    if (videoRef.current) videoRef.current.playbackRate = newSpeed;
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  if (isEmbed) {
    return (
      <div
        className="glass-card"
        style={{ overflow: 'hidden', aspectRatio: '16 / 9', background: '#020617' }}
      >
        <iframe
          src={sourceUrl}
          title="مشغل الفيديو التعليمي"
          style={{ inlineSize: '100%', blockSize: '100%', border: 0 }}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="glass-card"
      style={{ overflow: 'hidden', background: '#030712', position: 'relative' }}
    >
      {resumedBanner && initialPositionSec > 2 && (
        <div
          style={{
            padding: '0.55rem 1rem',
            background: 'rgba(37, 99, 235, 0.22)',
            borderBlockEnd: '1px solid rgba(56, 189, 248, 0.3)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.86rem',
          }}
        >
          <span>
            تم استكمال المشاهدة تلقائياً من الدقيقة <strong className="mono">{formatDuration(initialPositionSec)}</strong>
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              if (videoRef.current) videoRef.current.currentTime = 0;
              setResumedBanner(false);
            }}
          >
            ابدأ من البداية
          </button>
        </div>
      )}

      <div style={{ position: 'relative', aspectRatio: '16 / 9', background: '#020617' }}>
        <video
          ref={videoRef}
          poster={thumbnailUrl || '/images/course-quantum.jpg'}
          playsInline
          preload="metadata"
          muted={muted}
          onClick={togglePlay}
          onLoadedMetadata={(e) => {
            const v = e.currentTarget;
            setDuration(v.duration || 0);
            if (initialPositionSec > 0 && initialPositionSec < (v.duration || 0) - 1) {
              v.currentTime = initialPositionSec;
              setCurrentTime(initialPositionSec);
            }
          }}
          onPlay={() => {
            setPlaying(true);
            if (!viewIncrementedRef.current) {
              viewIncrementedRef.current = true;
              saveProgress(videoRef.current?.currentTime || 0, videoRef.current?.duration || 0, true);
            }
          }}
          onPause={() => {
            setPlaying(false);
            if (videoRef.current) {
              saveProgress(videoRef.current.currentTime, videoRef.current.duration);
            }
          }}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            setCurrentTime(v.currentTime);
            onTimeChange?.(v.currentTime);
            const now = Date.now();
            if (now - lastSavedRef.current >= 5000) {
              lastSavedRef.current = now;
              saveProgress(v.currentTime, v.duration);
            }
          }}
          onEnded={() => {
            setPlaying(false);
            if (videoRef.current) {
              saveProgress(videoRef.current.duration || currentTime, videoRef.current.duration || duration);
            }
          }}
          style={{ inlineSize: '100%', blockSize: '100%', objectFit: 'contain', cursor: 'pointer' }}
        >
          {captionsUrl && (
            <track
              kind="captions"
              src={`/api/stream/${videoId}?type=caption`}
              srcLang="ar"
              label="العربية"
              default
            />
          )}
        </video>
      </div>

      {/* Custom Accessible Smart Control Bar */}
      <div
        style={{
          padding: '0.75rem 0.85rem',
          background: 'rgba(6, 11, 26, 0.96)',
          borderBlockStart: '1px solid var(--border-subtle)',
          display: 'grid',
          gap: '0.65rem',
          maxInlineSize: '100%',
          overflow: 'hidden',
        }}
      >
        {/* Scrubber */}
        <div style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr) auto', alignItems: 'center', gap: '0.55rem' }} dir="ltr">
          <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
            {formatDuration(currentTime)}
          </span>
          <input
            type="range"
            aria-label="شريط تقدم الفيديو"
            min={0}
            max={Math.max(1, duration)}
            step={0.5}
            value={Math.min(currentTime, duration || 1)}
            onChange={(e) => {
              const val = Number(e.target.value);
              setCurrentTime(val);
              if (videoRef.current) videoRef.current.currentTime = val;
            }}
            style={{ inlineSize: '100%', minInlineSize: 0, accentColor: '#38bdf8', cursor: 'pointer' }}
          />
          <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
            {formatDuration(duration)}
          </span>
        </div>

        {/* Buttons Row */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.45rem',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.35rem' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ paddingInline: '0.75rem' }}
              onClick={togglePlay}
              aria-label={playing ? 'إيقاف مؤقت' : 'تشغيل الفيديو'}
            >
              {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
              <span>{playing ? 'إيقاف' : 'تشغيل'}</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ paddingInline: '0.6rem' }}
              onClick={() => skip(-10)}
              aria-label="ترجيع 10 ثوانٍ"
            >
              <Rewind size={14} aria-hidden="true" />
              <span className="mono">-10s</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ paddingInline: '0.6rem' }}
              onClick={() => skip(10)}
              aria-label="تقديم 10 ثوانٍ"
            >
              <FastForward size={14} aria-hidden="true" />
              <span className="mono">+10s</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ paddingInline: '0.6rem' }}
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? 'إلغاء كتم الصوت' : 'كتم الصوت'}
            >
              {muted ? <VolumeX size={15} aria-hidden="true" /> : <Volume2 size={15} aria-hidden="true" />}
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem' }}>
            {captionsUrl && (
              <button
                type="button"
                className={`btn btn-sm ${captionsOn ? 'btn-secondary' : 'btn-ghost'}`}
                onClick={() => setCaptionsOn((c) => !c)}
                aria-pressed={captionsOn}
                aria-label="الترجمة النصية"
              >
                <Subtitles size={15} aria-hidden="true" />
                <span>CC</span>
              </button>
            )}

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem' }}>
              <span className="visually-hidden">سرعة التشغيل</span>
              <select
                value={speed}
                onChange={(e) => changeSpeed(Number(e.target.value))}
                className="select"
                style={{ minBlockSize: 36, paddingBlock: '0.25rem', paddingInline: '0.6rem', inlineSize: 'auto', fontSize: '0.84rem' }}
                aria-label="سرعة التشغيل"
              >
                {SPEEDS.map((s) => (
                  <option key={s} value={s}>
                    {s}x
                  </option>
                ))}
              </select>
            </label>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem' }}>
              <Settings size={14} className="text-electric" aria-hidden="true" />
              <span className="visually-hidden">جودة الفيديو</span>
              <select
                value={quality}
                onChange={(e) => setQuality(e.target.value)}
                className="select"
                style={{ minBlockSize: 36, paddingBlock: '0.25rem', paddingInline: '0.6rem', inlineSize: 'auto', fontSize: '0.84rem' }}
                aria-label="دقة قناة الفيديو"
              >
                {qualityOptions.map((q) => (
                  <option key={q} value={q}>
                    {q === '1080p' ? '1080p Full HD' : q === '720p' ? '720p HD' : q === '480p' ? '480p SD' : '360p (سريع)'}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={toggleFullscreen}
              aria-label="ملء الشاشة"
            >
              <Maximize size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
