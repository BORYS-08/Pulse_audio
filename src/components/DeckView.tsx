import { Plus, Repeat, Shuffle, Sparkles } from 'lucide-react';
import type { AppViewContext } from '../types/appView';
import { getBaseColorTheme } from '../theme/lyricTheme';

export default function DeckView({ app }: { app: AppViewContext }) {
  const { prefs, setPrefs, dsp, customPresets, presetNameDraft, setPresetNameDraft, showPresetCreator, setShowPresetCreator, isPlaying, setCurrentTime, shuffle, setShuffle, repeatMode, setRepeatMode, activePage, deckView, setDeckView, tilt, setTilt, engineRef, deckSwipeXRef, colorSwipeXRef, activeLyricRef, triggerHaptic, showToast, cyclePurpleShade, currentTrack, effectivePowerTier, activeLyricIndex, theme, activeAccent, showOwnerInfo, playTrackById, handleSeek, handleNext, handlePrev, applyVibeMode, handleSaveCustomPreset, SPECTRUM_PALETTES, VIBE_MODES, EditorialArtwork, SpectrumCanvas } = app;
  return (
    <>
        {activePage === 'deck' && currentTrack && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center min-h-[calc(100dvh-250px)]">
            {/* Left / Center Stage */}
            <div className="lg:col-span-6 flex flex-col items-center">
              {/* 3-Mode Deck Switcher */}
              <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-white/[0.04] border border-white/10 mb-4">
                {[
                  { id: 'vinyl', label: 'Vinyl' },
                  { id: 'cover', label: 'Cover' },
                  { id: 'spectrum', label: 'Spectrum' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic(8);
                      setDeckView(m.id);
                    }}
                    className={`px-4 py-1.5 rounded-xl text-[11px] font-mono uppercase tracking-[0.14em] transition cursor-pointer ${
                      deckView === m.id ? 'pulse-btn-active font-semibold' : 'text-white/50 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {/* VIEW A: 12" Brushed Circular Vinyl Platter + Titanium S-Tonearm */}
              {deckView === 'vinyl' && (
                <div
                  onPointerDown={(e) => {
                    deckSwipeXRef.current = e.clientX;
                  }}
                  onPointerUp={(e) => {
                    if (deckSwipeXRef.current === null) return;
                    const dx = e.clientX - deckSwipeXRef.current;
                    deckSwipeXRef.current = null;
                    if (Math.abs(dx) > 48) {
                      if (dx < 0) handleNext();
                      else handlePrev();
                    }
                  }}
                  className="relative w-[280px] h-[280px] sm:w-[336px] sm:h-[336px] flex items-center justify-center my-2 touch-pan-y select-none"
                >
                  <div
                    className={`absolute inset-0 rounded-full transition-all duration-700 pointer-events-none ${
                      isPlaying && effectivePowerTier !== 'saver' ? 'pulse-halo-breathe' : ''
                    }`}
                    style={{
                      boxShadow: isPlaying
                        ? `0 0 70px rgba(${theme.rgb}, 0.38), inset 0 0 32px rgba(${theme.rgb}, 0.18)`
                        : `0 0 28px rgba(${theme.rgb}, 0.16)`,
                    }}
                  />
                  {/* Machined Hairline Outer Bezel Ring */}
                  <div
                    className="absolute inset-1 rounded-full border pointer-events-none"
                    style={{
                      borderColor: `rgba(${theme.rgb}, 0.22)`,
                      boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.12)',
                    }}
                  />

                  <div
                    className={`w-[258px] h-[258px] sm:w-[310px] sm:h-[310px] rounded-full relative flex items-center justify-center border border-white/10 shadow-2xl ${
                      effectivePowerTier !== 'saver' ? 'pulse-vinyl-spin' : ''
                    } ${!isPlaying ? 'pulse-vinyl-paused' : ''}`}
                    style={{
                      background:
                        'repeating-radial-gradient(circle at center, #0d0d12 0px, #0d0d12 2px, #16161d 3px, #0a0a0e 5px)',
                    }}
                  >
                    <div
                      className="absolute inset-0 rounded-full pointer-events-none"
                      style={{
                        background:
                          'conic-gradient(from 40deg, transparent 0deg, rgba(255,255,255,0.08) 45deg, transparent 90deg, transparent 220deg, rgba(255,255,255,0.06) 265deg, transparent 310deg)',
                      }}
                    />

                    <div
                      className="w-[102px] h-[102px] sm:w-[114px] sm:h-[114px] rounded-full overflow-hidden border-2 relative shadow-xl transition-colors duration-700"
                      style={{ borderColor: activeAccent }}
                    >
                      <EditorialArtwork
                        type={currentTrack.artType}
                        accent={activeAccent}
                        title={currentTrack.title}
                        coverUrl={currentTrack.coverUrl}
                        compact
                      />
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-4 h-4 rounded-full bg-black border border-white/40" />
                      </div>
                    </div>
                  </div>

                  {/* Machined Titanium S-Tonearm */}
                  <svg
                    viewBox="0 0 120 180"
                    className="absolute -right-2 -top-1 w-24 h-36 pointer-events-none transition-transform duration-700 origin-[76%_16%]"
                    style={{
                      transform: isPlaying ? 'rotate(16deg)' : 'rotate(-4deg)',
                    }}
                  >
                    <circle cx="91" cy="29" r="14" fill="#18181f" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
                    <circle cx="91" cy="29" r="5" fill={activeAccent} />
                    <path
                      d="M91 29 C93 74, 88 106, 62 128"
                      fill="none"
                      stroke="#d4d4d8"
                      strokeWidth="4.2"
                      strokeLinecap="round"
                    />
                    <rect
                      x="48"
                      y="124"
                      width="18"
                      height="10"
                      rx="3"
                      transform="rotate(-38 57 129)"
                      fill="#18181f"
                      stroke={activeAccent}
                      strokeWidth="1.8"
                    />
                  </svg>
                </div>
              )}

              {/* VIEW B: 3D-Tilt High-Res Album Cover Sleeve */}
              {deckView === 'cover' && (
                <div
                  onPointerDown={(e) => {
                    deckSwipeXRef.current = e.clientX;
                  }}
                  onPointerMove={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    const x = ((e.clientX - r.left) / r.width - 0.5) * 14;
                    const y = ((e.clientY - r.top) / r.height - 0.5) * -14;
                    setTilt({ x, y });
                  }}
                  onPointerUp={(e) => {
                    if (deckSwipeXRef.current === null) return;
                    const dx = e.clientX - deckSwipeXRef.current;
                    deckSwipeXRef.current = null;
                    if (Math.abs(dx) > 48) {
                      if (dx < 0) handleNext();
                      else handlePrev();
                    }
                  }}
                  onPointerLeave={() => {
                    setTilt({ x: 0, y: 0 });
                    deckSwipeXRef.current = null;
                  }}
                  className="w-[274px] h-[274px] sm:w-[324px] sm:h-[324px] rounded-[24px] overflow-hidden border border-white/15 relative transition-transform duration-200 my-2 touch-pan-y select-none"
                  style={{
                    transform: `perspective(800px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`,
                    boxShadow: `0 22px 60px rgba(${theme.rgb}, 0.28)`,
                  }}
                >
                  <EditorialArtwork
                    type={currentTrack.artType}
                    accent={activeAccent}
                    title={currentTrack.title}
                    coverUrl={currentTrack.coverUrl}
                  />
                </div>
              )}

              {/* VIEW C: Live Multi-Color 60 FPS RTA Spectrum */}
              {deckView === 'spectrum' && (
                <div className="w-full max-w-md space-y-2.5 my-1">
                  <div className="w-full h-[240px] sm:h-[272px] pulse-card rounded-2xl p-3 overflow-hidden">
                    <SpectrumCanvas
                      engine={engineRef.current}
                      isPlaying={isPlaying}
                      accent={activeAccent}
                      secondaryAccent={prefs.customSecondaryHex}
                      spectrumPalette={prefs.spectrumPalette || 'dual'}
                      fpsCap={effectivePowerTier === 'eco' ? 30 : prefs.spectrumFps}
                    />
                  </div>
                  <div className="flex items-center justify-center gap-1.5 flex-wrap">
                    {SPECTRUM_PALETTES.map((sp) => (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => {
                          triggerHaptic(8);
                          setPrefs((p) => ({ ...p, spectrumPalette: sp.id }));
                          showToast(`Spectrum · ${sp.label}`);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-mono transition cursor-pointer ${
                          (prefs.spectrumPalette || 'dual') === sp.id
                            ? 'pulse-btn-active'
                            : 'bg-white/[0.04] border border-white/10 text-white/55 hover:text-white'
                        }`}
                      >
                        {sp.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Track Title + Clean Album Cover Preview + Tactile Shuffle/Repeat */}
              <div className="w-full max-w-md mt-4 flex items-center gap-3 px-1">
                {deckView !== 'cover' && (
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(8);
                      setDeckView('cover');
                    }}
                    className="w-12 h-12 rounded-xl overflow-hidden border shrink-0 shadow-lg active:scale-95 transition cursor-pointer"
                    style={{ borderColor: `rgba(${theme.rgb}, 0.42)` }}
                    aria-label="Open Album Cover"
                  >
                    <EditorialArtwork
                      type={currentTrack.artType}
                      accent={activeAccent}
                      title={currentTrack.title}
                      coverUrl={currentTrack.coverUrl}
                      compact
                    />
                  </button>
                )}

                <div className="min-w-0 flex-1">
                  <h1 className="text-lg sm:text-2xl font-semibold tracking-tight truncate">{currentTrack.title}</h1>
                  <p className="text-xs font-mono text-white/50 truncate mt-0.5 tabular-nums">
                    {showOwnerInfo
                      ? `${currentTrack.artist} · ${currentTrack.bpm} BPM · ${currentTrack.musicalKey}`
                      : currentTrack.artist}
                  </p>
                </div>

                {/* Tactile Shuffle & Repeat Controls (Always Accessible on Mobile & Desktop) */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(8);
                      setShuffle((v) => {
                        showToast(!v ? 'Shuffle · ON' : 'Shuffle · OFF');
                        return !v;
                      });
                    }}
                    className={`w-8 h-8 rounded-xl flex items-center justify-center transition cursor-pointer ${
                      shuffle ? 'pulse-btn-active' : 'pulse-card text-white/45 hover:text-white'
                    }`}
                    aria-label="Toggle Shuffle"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(8);
                      setRepeatMode((m) => {
                        const next = m === 'all' ? 'one' : m === 'one' ? 'off' : 'all';
                        showToast(`Repeat · ${next === 'all' ? 'All' : next === 'one' ? 'Track 1' : 'Off'}`);
                        return next;
                      });
                    }}
                    className={`w-8 h-8 rounded-xl flex items-center justify-center text-[9px] font-mono transition cursor-pointer relative ${
                      repeatMode !== 'off' ? 'pulse-btn-active' : 'pulse-card text-white/45 hover:text-white'
                    }`}
                    aria-label="Cycle Repeat Mode"
                  >
                    <Repeat className="w-3.5 h-3.5" />
                    {repeatMode === 'one' && (
                      <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-black border border-current text-[8px] flex items-center justify-center">
                        1
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Customizable Sound Presets Row */}
              <div className="w-full max-w-md mt-3.5 space-y-2">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  {[...VIBE_MODES, ...customPresets].map((v) => {
                    const active = dsp.vibe === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => applyVibeMode(v.id)}
                        className={`px-3 py-1.5 rounded-xl text-[10px] font-mono uppercase tracking-[0.12em] shrink-0 transition active:scale-95 cursor-pointer ${
                          active ? 'pulse-btn-active font-semibold' : 'pulse-card text-white/60 hover:text-white'
                        }`}
                      >
                        {v.label}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setShowPresetCreator((v) => !v)}
                    className="px-2.5 py-1.5 rounded-xl pulse-card text-[10px] font-mono text-white/55 hover:text-white shrink-0 flex items-center gap-1 cursor-pointer"
                    aria-label="Save Custom Sound Preset"
                  >
                    <Plus className="w-3 h-3" /> Save
                  </button>
                </div>

                {showPresetCreator && (
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={presetNameDraft}
                      onChange={(e) => setPresetNameDraft(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveCustomPreset()}
                      placeholder="Name your current sound preset..."
                      className="flex-1 min-w-0 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder:text-white/35 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleSaveCustomPreset}
                      className="px-3 py-1.5 rounded-xl pulse-btn-active text-[10px] font-mono uppercase cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Editorial Synced Lyrics Stage */}
            <div className="lg:col-span-6 pulse-card rounded-[26px] p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/[0.06]">
                <button
                  type="button"
                  onPointerDown={(e) => {
                    colorSwipeXRef.current = e.clientX;
                  }}
                  onPointerUp={(e) => {
                    if (colorSwipeXRef.current === null) return;
                    const dx = e.clientX - colorSwipeXRef.current;
                    colorSwipeXRef.current = null;
                    if (Math.abs(dx) > 26) {
                      cyclePurpleShade(dx < 0 ? 1 : -1);
                    }
                  }}
                  onClick={() => {
                    triggerHaptic(8);
                    setPrefs((p) => {
                      const next = !p.lyricReactive;
                      showToast(
                        next
                          ? 'Lyric-Reactive Colors · ON'
                          : `Locked · ${getBaseColorTheme(p.purpleShade, p.customAccentHex).name}`
                      );
                      return { ...p, lyricReactive: next };
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-[0.14em] border transition cursor-pointer touch-pan-y select-none"
                  style={{
                    borderColor: prefs.lyricReactive ? `rgba(${theme.rgb}, 0.6)` : 'rgba(255,255,255,0.12)',
                    backgroundColor: prefs.lyricReactive ? `rgba(${theme.rgb}, 0.14)` : 'rgba(255,255,255,0.03)',
                    color: prefs.lyricReactive ? theme.soft : 'rgba(255,255,255,0.55)',
                  }}
                >
                  <Sparkles className="w-3 h-3" />
                  {prefs.lyricReactive
                    ? `Lyric Reactive · ${theme.label}`
                    : `Locked · ${getBaseColorTheme(prefs.purpleShade, prefs.customAccentHex).name}`}
                </button>
                <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-white/40">{currentTrack.mood}</span>
              </div>
              <div className="space-y-2 h-[300px] sm:h-[380px] overflow-y-auto scrollbar-none py-6 pulse-lyrics-mask">
                {(currentTrack.lyrics || []).length > 0 ? (
                  currentTrack.lyrics.map((line, i) => {
                    const active = i === activeLyricIndex;
                    return (
                      <button
                        key={`${line.time}-${i}`}
                        ref={active ? activeLyricRef : null}
                        type="button"
                        onClick={async () => {
                          triggerHaptic(8);
                          const el = engineRef.current.getActiveEl();
                          if (!el || !el.src) {
                            await playTrackById(currentTrack.id, true);
                          }
                          handleSeek(line.time + 0.05);
                          setCurrentTime(line.time + 0.05);
                        }}
                        className={`w-full text-left transition-all duration-500 cursor-pointer rounded-2xl px-4 py-2.5 ${
                          active
                            ? 'text-white text-lg sm:text-[22px] font-semibold tracking-tight leading-snug'
                            : 'text-white/30 text-sm sm:text-base font-medium hover:text-white/70'
                        }`}
                        style={
                          active
                            ? {
                                background: `linear-gradient(90deg, rgba(${theme.rgb}, 0.16) 0%, transparent 100%)`,
                                borderLeft: `2px solid ${activeAccent}`,
                                textShadow: `0 0 28px rgba(${theme.rgb}, 0.6)`,
                              }
                            : undefined
                        }
                      >
                        <span>{line.text}</span>
                      </button>
                    );
                  })
                ) : (
                  <p className="text-xs font-mono text-white/40 py-10 text-center">
                    No synced lyrics cached yet for this track.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}


    </>
  );
}
