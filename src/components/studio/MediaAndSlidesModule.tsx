import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Film,
  Headphones,
  Maximize2,
  Pause,
  Play,
  Presentation,
  RotateCcw,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AudioChapter, SlideItem } from '../../types';

interface MediaAndSlidesModuleProps {
  audioUrl: string;
  audioTitle: string;
  audioDurationLabel: string;
  audioChapters: AudioChapter[];
  slides: SlideItem[];
  videoUrl?: string;
  videoNote: string;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function MediaAndSlidesModule({
  audioUrl,
  audioTitle,
  audioDurationLabel,
  audioChapters,
  slides,
  videoUrl: initialVideoUrl,
  videoNote,
}: MediaAndSlidesModuleProps) {
  const [mediaMode, setMediaMode] = useState<'synced' | 'audio' | 'video'>('synced');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [manualSlideIdx, setManualSlideIdx] = useState<number | null>(null);
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(
    initialVideoUrl || null
  );
  const [customVideoName, setCustomVideoName] = useState<string>('');
  const [zoomedSlide, setZoomedSlide] = useState<SlideItem | null>(null);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.playbackRate = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.muted = isMuted;
  }, [isMuted]);

  useEffect(() => {
    setCustomVideoUrl(initialVideoUrl || null);
    setCustomVideoName('');
  }, [initialVideoUrl]);

  useEffect(() => {
    return () => {
      if (customVideoUrl && customVideoUrl.startsWith('blob:')) {
        URL.revokeObjectURL(customVideoUrl);
      }
    };
  }, [customVideoUrl]);

  useEffect(() => {
    if (!zoomedSlide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomedSlide(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomedSlide]);

  const syncedSlideIdx = useMemo(() => {
    if (slides.length === 0) return 0;
    let best = 0;
    slides.forEach((s, idx) => {
      if ((s.audioStartSec ?? 0) <= currentTime + 0.2) {
        best = idx;
      }
    });
    return best;
  }, [slides, currentTime]);

  const activeSlideIdx = manualSlideIdx !== null ? manualSlideIdx : syncedSlideIdx;
  const activeSlide = slides[activeSlideIdx] || slides[0];

  const activeChapterIdx = useMemo(() => {
    let best = 0;
    audioChapters.forEach((ch, idx) => {
      if (ch.timeSec <= currentTime + 0.4) {
        best = idx;
      }
    });
    return best;
  }, [audioChapters, currentTime]);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el) return;
    setManualSlideIdx(null);
    if (el.paused) {
      try {
        await el.play();
      } catch {
        setIsPlaying(false);
      }
    } else {
      el.pause();
    }
  };

  const seekTo = async (timeSec: number, autoPlay = true) => {
    const el = audioRef.current;
    if (!el) return;
    setManualSlideIdx(null);
    el.currentTime = Math.max(0, Math.min(timeSec, duration || 999));
    setCurrentTime(el.currentTime);
    if (autoPlay && el.paused) {
      try {
        await el.play();
      } catch {
        // user gesture handled cleanly
      }
    }
  };

  const handleVideoFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (customVideoUrl && customVideoUrl.startsWith('blob:')) {
      URL.revokeObjectURL(customVideoUrl);
    }
    const blobUrl = URL.createObjectURL(file);
    setCustomVideoUrl(blobUrl);
    setCustomVideoName(file.name);
    setMediaMode('video');
    e.target.value = '';
  };

  const handleResetVideo = () => {
    if (customVideoUrl && customVideoUrl.startsWith('blob:')) {
      URL.revokeObjectURL(customVideoUrl);
    }
    setCustomVideoUrl(initialVideoUrl || null);
    setCustomVideoName('');
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Hidden shared HTML5 audio engine */}
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />

      {/* Mode Switcher Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <p className="text-xs font-semibold text-[#0d9488] tracking-wide">
            Direkt auf der Lernplattform konsumieren
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0b2545] mt-0.5">
            Audio-Podcast, Präsentations-Video &amp; 12 PowerPoint-Folien
          </h3>
        </div>

        <div
          className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200 w-full sm:w-auto"
          role="tablist"
          aria-label="Medienmodus wählen"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mediaMode === 'synced'}
            onClick={() => setMediaMode('synced')}
            className={`inline-flex items-center justify-center gap-1.5 px-2 sm:px-3 min-h-[44px] sm:min-h-[38px] rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              mediaMode === 'synced'
                ? 'bg-white text-[#0b2545] shadow-xs'
                : 'text-slate-600 hover:text-[#0b2545]'
            }`}
          >
            <Presentation className="w-3.5 h-3.5 shrink-0" />
            <span>Folien-Video</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mediaMode === 'audio'}
            onClick={() => setMediaMode('audio')}
            className={`inline-flex items-center justify-center gap-1.5 px-2 sm:px-3 min-h-[44px] sm:min-h-[38px] rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              mediaMode === 'audio'
                ? 'bg-white text-[#0b2545] shadow-xs'
                : 'text-slate-600 hover:text-[#0b2545]'
            }`}
          >
            <Headphones className="w-3.5 h-3.5 shrink-0" />
            <span>Audio</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mediaMode === 'video'}
            onClick={() => setMediaMode('video')}
            className={`inline-flex items-center justify-center gap-1.5 px-2 sm:px-3 min-h-[44px] sm:min-h-[38px] rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              mediaMode === 'video'
                ? 'bg-white text-[#0b2545] shadow-xs'
                : 'text-slate-600 hover:text-[#0b2545]'
            }`}
          >
            <Film className="w-3.5 h-3.5 shrink-0" />
            <span>Video</span>
          </button>
        </div>
      </div>

      {/* Mode 1: Synced PowerPoint + Audio Presentation Stage */}
      {mediaMode === 'synced' && activeSlide && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 bg-[#0b2545] rounded-2xl overflow-hidden border border-slate-200 flex flex-col">
            <div className="relative aspect-video bg-[#111827] flex items-center justify-center overflow-hidden">
              <img
                src={activeSlide.imageUrl}
                alt={activeSlide.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain bg-[#efede8]"
              />

              {/* Top-right slide index & zoom */}
              <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                <span className="px-2.5 py-1 rounded-lg bg-[#0b2545]/85 text-white text-xs font-mono tabular-nums backdrop-blur-xs">
                  Folie {activeSlide.slideNumber} / {slides.length}
                </span>
                <button
                  type="button"
                  onClick={() => setZoomedSlide(activeSlide)}
                  aria-label="Folie vergrößern"
                  className="w-10 h-10 rounded-lg bg-[#0b2545]/85 text-white hover:bg-[#0b2545] flex items-center justify-center cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>

              {/* Prev / Next arrows on stage */}
              <button
                type="button"
                onClick={() =>
                  setManualSlideIdx(
                    (activeSlideIdx - 1 + slides.length) % slides.length
                  )
                }
                aria-label="Vorherige Folie"
                className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 text-[#0b2545] shadow-md flex items-center justify-center hover:bg-white cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setManualSlideIdx((activeSlideIdx + 1) % slides.length)
                }
                aria-label="Nächste Folie"
                className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 text-[#0b2545] shadow-md flex items-center justify-center hover:bg-white cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Integrated Player Controls Bar */}
            <div className="p-3.5 sm:p-5 text-white space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs text-emerald-300 font-semibold truncate">
                    {manualSlideIdx !== null
                      ? 'Manuelle Folienansicht (Play synchronisiert wieder)'
                      : 'Synchronisierte Audio-Präsentation'}
                  </p>
                  <p className="text-sm font-bold truncate">{activeSlide.title}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                  {([0.85, 1, 1.25, 1.5] as const).map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setPlaybackRate(rate)}
                      className={`px-2.5 min-h-[34px] rounded-md text-xs font-mono tabular-nums cursor-pointer transition-colors ${
                        playbackRate === rate
                          ? 'bg-[#0d9488] text-white'
                          : 'bg-white/10 text-white/80 hover:bg-white/20'
                      }`}
                    >
                      {rate}x
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    aria-label={isMuted ? 'Ton einschalten' : 'Stummschalten'}
                    className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause' : 'Abspielen'}
                  className="w-11 h-11 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                >
                  {isPlaying ? (
                    <Pause className="w-5 h-5" />
                  ) : (
                    <Play className="w-5 h-5 ml-0.5" />
                  )}
                </button>

                <div className="flex-1 flex items-center gap-3">
                  <span className="font-mono text-xs tabular-nums text-white/80 w-10">
                    {formatTime(currentTime)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={duration || 100}
                    step={0.2}
                    value={currentTime}
                    onChange={(e) => seekTo(Number(e.target.value), false)}
                    aria-label="Audio-Wiedergabeposition"
                    className="w-full accent-[#14b8a6] cursor-pointer"
                  />
                  <span className="font-mono text-xs tabular-nums text-white/80 w-10 text-right">
                    {duration ? formatTime(duration) : audioDurationLabel}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Active Slide Takeaways + Audio Chapters */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  Prüfungsinhalt dieser Folie
                </p>
                <h4 className="font-display text-base font-bold text-[#0b2545] mt-0.5">
                  {activeSlide.title}
                </h4>
                <ul className="mt-3 space-y-2">
                  {activeSlide.takeaways.map((point, idx) => (
                    <li
                      key={idx}
                      className="text-sm text-slate-700 leading-relaxed flex items-start gap-2"
                    >
                      <span className="font-mono text-xs font-bold text-[#0d9488] mt-1">
                        0{idx + 1}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-500 mb-2">
                  Podcast-Kapitel direkt anspringen
                </p>
                <div className="space-y-1.5">
                  {audioChapters.map((ch, idx) => {
                    const active = idx === activeChapterIdx;
                    return (
                      <button
                        key={ch.label}
                        type="button"
                        onClick={() => seekTo(ch.timeSec, true)}
                        className={`w-full text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer ${
                          active
                            ? 'bg-emerald-50 border-emerald-300 text-[#0b2545]'
                            : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                          <span className="truncate">{ch.label}</span>
                          <span className="font-mono tabular-nums text-[#0d9488] shrink-0">
                            {formatTime(ch.timeSec)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mode 2: Dedicated Audio Podcast Studio */}
      {mediaMode === 'audio' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Audio pausieren' : 'Audio abspielen'}
                className="w-14 h-14 rounded-2xl bg-[#0b2545] hover:bg-[#133868] text-white flex items-center justify-center shrink-0 cursor-pointer shadow-sm transition-colors"
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6" />
                ) : (
                  <Play className="w-6 h-6 ml-0.5" />
                )}
              </button>
              <div>
                <p className="text-xs font-semibold text-[#0d9488]">
                  Kompakt-Audio · {audioDurationLabel}
                </p>
                <h4 className="font-display text-lg sm:text-xl font-bold text-[#0b2545]">
                  {audioTitle}
                </h4>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {([0.85, 1, 1.25, 1.5] as const).map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setPlaybackRate(rate)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold tabular-nums border cursor-pointer ${
                    playbackRate === rate
                      ? 'bg-[#0b2545] text-white border-[#0b2545]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0d9488] transition-all duration-150"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-500">
              <span>{formatTime(currentTime)}</span>
              <span>{duration ? formatTime(duration) : audioDurationLabel}</span>
            </div>
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.2}
              value={currentTime}
              onChange={(e) => seekTo(Number(e.target.value), false)}
              aria-label="Audio-Fortschritt"
              className="w-full accent-[#0d9488] cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {audioChapters.map((ch, idx) => {
              const active = idx === activeChapterIdx;
              return (
                <button
                  key={ch.label}
                  type="button"
                  onClick={() => seekTo(ch.timeSec, true)}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'bg-emerald-50 border-emerald-300'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-display font-bold text-sm text-[#0b2545]">
                      {ch.label}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#0d9488] tabular-nums">
                      {formatTime(ch.timeSec)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {ch.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Mode 3: Dedicated Native Video Player (.mp4 / .webm) */}
      {mediaMode === 'video' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="font-display text-lg font-bold text-[#0b2545]">
                Direkter Video-Player
              </h4>
              <p className="text-sm text-slate-600 mt-0.5">{videoNote}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {customVideoName && initialVideoUrl && (
                <button
                  type="button"
                  onClick={handleResetVideo}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#0b2545] text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Standard-Video</span>
                </button>
              )}

              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0">
                <Upload className="w-4 h-4" />
                <span>Video-Datei laden (.mp4 / .webm)</span>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,video/*"
                  onChange={handleVideoFileSelect}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          {customVideoUrl ? (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500">
                {customVideoName ? (
                  <span>
                    Geladenes Video: <strong className="text-[#0b2545]">{customVideoName}</strong>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[#0d9488] font-semibold">
                    <Film className="w-3.5 h-3.5 shrink-0" />
                    <span>Original-Erklärvideo: „Die Rüstung unseres Körpers“ (.mp4)</span>
                  </span>
                )}
              </div>
              <video
                key={customVideoUrl}
                src={customVideoUrl}
                controls
                playsInline
                preload="metadata"
                className="w-full max-h-[520px] rounded-2xl bg-slate-950 border border-slate-200"
              />
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center space-y-3">
              <Film className="w-9 h-9 text-[#0d9488] mx-auto" />
              <p className="text-sm font-semibold text-[#0b2545]">
                Noch keine separate .mp4-Videodatei gewählt
              </p>
              <p className="text-xs text-slate-600 max-w-lg mx-auto leading-relaxed">
                Klicke oben auf „Video-Datei laden“, um dein NotebookLM-Video lokal direkt hier abzuspielen — oder nutze das synchronisierte <strong>Folien-Video</strong> mit allen 12 PowerPoint-Folien und der Original-Audio-Spur.
              </p>
              <button
                type="button"
                onClick={() => setMediaMode('synced')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0d9488] text-white text-xs font-semibold hover:bg-[#0f766e] cursor-pointer"
              >
                <Presentation className="w-4 h-4" />
                <span>Synchronisiertes Folien-Video starten</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Full 12-Slide Original PowerPoint Deck Gallery */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-slate-500">
              1:1 Originalmaterial aus deinem Unterricht
            </p>
            <h4 className="font-display text-lg font-bold text-[#0b2545]">
              Alle {slides.length} PowerPoint-Folien zum Durchblättern &amp; Vergrößern
            </h4>
          </div>
          <span className="text-xs text-slate-500">
            Klicke auf eine Folie zum Vergrößern oder Synchronisieren
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {slides.map((slide, idx) => {
            const isActive = idx === activeSlideIdx && mediaMode === 'synced';
            return (
              <article
                key={slide.id}
                className={`bg-white rounded-2xl border overflow-hidden transition-all flex flex-col ${
                  isActive
                    ? 'border-[#0d9488] ring-2 ring-[#0d9488]/20'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setZoomedSlide(slide)}
                  className="relative aspect-video bg-[#efede8] overflow-hidden group cursor-pointer text-left"
                >
                  <img
                    src={slide.imageUrl}
                    alt={slide.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#0b2545]/85 text-white font-mono text-[11px] font-semibold tabular-nums">
                    {String(slide.slideNumber).padStart(2, '0')}
                  </span>
                </button>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h5 className="font-display font-bold text-sm text-[#0b2545]">
                      {slide.title}
                    </h5>
                    <ul className="mt-2 space-y-1">
                      {slide.takeaways.map((t, tIdx) => (
                        <li
                          key={tIdx}
                          className="text-xs text-slate-600 leading-relaxed"
                        >
                          • {t}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMediaMode('synced');
                        setManualSlideIdx(idx);
                      }}
                      className="min-h-[40px] px-2 -ml-2 text-xs font-semibold text-[#0d9488] hover:text-[#0b2545] cursor-pointer"
                    >
                      Auf Bühne zeigen
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoomedSlide(slide)}
                      className="min-h-[40px] px-2 -mr-2 text-xs font-semibold text-slate-600 hover:text-[#0b2545] cursor-pointer"
                    >
                      Vergrößern
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Slide Zoom Lightbox */}
      {zoomedSlide && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={zoomedSlide.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomedSlide(null);
          }}
        >
          <div className="bg-white rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
              <h4 className="font-display font-bold text-base text-[#0b2545]">
                {zoomedSlide.title}
              </h4>
              <button
                type="button"
                onClick={() => setZoomedSlide(null)}
                aria-label="Folie schließen"
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-[#efede8]">
              <img
                src={zoomedSlide.imageUrl}
                alt={zoomedSlide.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[68vh] object-contain mx-auto"
              />
            </div>
            <div className="p-4 sm:p-5 bg-white border-t border-slate-200 space-y-1.5">
              {zoomedSlide.takeaways.map((t, i) => (
                <p key={i} className="text-sm text-slate-700">
                  • {t}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
