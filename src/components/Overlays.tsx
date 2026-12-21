import { Minimize2, Pause, Play, Search, SkipBack, SkipForward, X } from 'lucide-react';
import type { AppViewContext } from '../types/appView';

export default function Overlays({ app }: { app: AppViewContext }) {
  const { setPrefs, customPresets, tracks, isPlaying, setActivePage, setShowSettings, showCmd, setShowCmd, cmdQuery, setCmdQuery, zenMode, setZenMode, nightClock, setNightClock, openingAct, setOpeningAct, toast, sleepEndAt, nowClock, showToast, currentTrack, activeLyricText, theme, activeAccent, weeklyAnthem, playTrackById, handleTogglePlay, handleNext, handlePrev, applyVibeMode, COLOR_THEMES, COLOR_THEME_ORDER, VIBE_MODES, formatTime, PulseLogoMark, EditorialArtwork } = app;
  return (
    <>
      {/* ---------------- COMMAND PALETTE (CTRL+K) ---------------- */}
      {showCmd && (
        <div
          onClick={() => setShowCmd(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-lg flex items-start justify-center pt-16 px-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-zinc-950 border border-white/15 p-3 space-y-2.5 shadow-2xl"
          >
            <div className="flex items-center gap-2 px-2">
              <Search className="w-4 h-4 text-white/45" />
              <input
                autoFocus
                type="text"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to track, preset, color, or action..."
                className="flex-1 bg-transparent text-sm text-white placeholder:text-white/35 focus:outline-none py-1.5"
              />
              <button type="button" onClick={() => setShowCmd(false)} className="text-white/50 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto space-y-3 pr-0.5">
              {(() => {
                const q = cmdQuery.trim().toLowerCase();
                const matchedTracks = tracks.filter((t) =>
                  `${t.title} ${t.artist} ${t.mood}`.toLowerCase().includes(q)
                );
                const matchedPresets = [...VIBE_MODES, ...customPresets].filter((v) =>
                  v.label.toLowerCase().includes(q)
                );
                const matchedColors = COLOR_THEME_ORDER.map((k) => COLOR_THEMES[k]).filter((c) =>
                  c.name.toLowerCase().includes(q)
                );
                const quickActions = [
                  { id: 'act-zen', label: 'Enter Zen Mode', run: () => setZenMode(true) },
                  { id: 'act-clock', label: 'Launch OLED Night Clock', run: () => setNightClock(true) },
                  { id: 'act-studio', label: 'Open Studio Console', run: () => setActivePage('studio') },
                  { id: 'act-lib', label: 'Open Smart Library', run: () => setActivePage('library') },
                  { id: 'act-settings', label: 'Open Settings Vault', run: () => setShowSettings(true) },
                ].filter((a) => !q || a.label.toLowerCase().includes(q));

                return (
                  <>
                    {matchedTracks.length > 0 && (
                      <div className="space-y-1">
                        <div className="px-2 text-[9px] font-mono uppercase tracking-[0.16em] text-white/35">
                          Tracks
                        </div>
                        {matchedTracks.slice(0, 6).map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              playTrackById(t.id, true);
                              setShowCmd(false);
                              setCmdQuery('');
                            }}
                            className="w-full px-3 py-2 rounded-xl hover:bg-white/[0.06] flex items-center justify-between text-left cursor-pointer"
                          >
                            <span className="text-xs font-medium truncate">{t.title}</span>
                            <span className="text-[10px] font-mono text-white/45">{t.artist}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {matchedPresets.length > 0 && (
                      <div className="space-y-1">
                        <div className="px-2 text-[9px] font-mono uppercase tracking-[0.16em] text-white/35">
                          Sound Presets
                        </div>
                        <div className="flex flex-wrap gap-1.5 px-1">
                          {matchedPresets.map((v) => (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => {
                                applyVibeMode(v.id);
                                setShowCmd(false);
                                setCmdQuery('');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-[10px] font-mono text-white/80 cursor-pointer"
                            >
                              {v.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {matchedColors.length > 0 && (
                      <div className="space-y-1">
                        <div className="px-2 text-[9px] font-mono uppercase tracking-[0.16em] text-white/35">
                          Color Themes
                        </div>
                        <div className="flex flex-wrap gap-1.5 px-1">
                          {matchedColors.slice(0, 8).map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => {
                                setPrefs((p) => ({ ...p, purpleShade: c.id, lyricReactive: false }));
                                showToast(`Theme · ${c.name}`);
                                setShowCmd(false);
                                setCmdQuery('');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-[10px] font-mono text-white/80 flex items-center gap-1.5 cursor-pointer"
                            >
                              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c.accent }} />
                              {c.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {quickActions.length > 0 && (
                      <div className="space-y-1">
                        <div className="px-2 text-[9px] font-mono uppercase tracking-[0.16em] text-white/35">
                          Quick Actions
                        </div>
                        {quickActions.map((a) => (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() => {
                              a.run();
                              setShowCmd(false);
                              setCmdQuery('');
                            }}
                            className="w-full px-3 py-1.5 rounded-xl hover:bg-white/[0.06] text-left text-xs text-white/75 cursor-pointer"
                          >
                            {a.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* ---------------- ZEN MODE OVERLAY ---------------- */}
      {zenMode && currentTrack && (
        <div
          className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-6 text-center"
          style={{
            background: `radial-gradient(circle at 50% 42%, rgba(${theme.rgb}, 0.28) 0%, #000000 72%)`,
          }}
        >
          <button
            type="button"
            onClick={() => setZenMode(false)}
            className="fixed top-5 right-5 w-10 h-10 rounded-xl pulse-card flex items-center justify-center text-white/75 cursor-pointer"
          >
            <Minimize2 className="w-4 h-4" />
          </button>
          <div
            className="w-60 h-60 rounded-3xl overflow-hidden border border-white/15 shadow-2xl mb-6 transition-all duration-700"
            style={{ boxShadow: `0 24px 70px rgba(${theme.rgb}, 0.32)` }}
          >
            <EditorialArtwork
              type={currentTrack.artType}
              accent={activeAccent}
              title={currentTrack.title}
              coverUrl={currentTrack.coverUrl}
            />
          </div>
          <h2 className="text-2xl font-semibold tracking-tight">{currentTrack.title}</h2>
          <p className="text-xs font-mono text-white/50 mt-1">{currentTrack.artist}</p>
          {activeLyricText && (
            <p className="mt-6 max-w-md text-base font-medium transition-colors duration-500" style={{ color: theme.soft }}>
              {activeLyricText}
            </p>
          )}
          <div className="mt-8 flex items-center gap-5">
            <button
              type="button"
              onClick={handlePrev}
              className="w-11 h-11 rounded-full pulse-card flex items-center justify-center text-white/75 hover:text-white active:scale-95 transition cursor-pointer"
              aria-label="Previous Track"
            >
              <SkipBack className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleTogglePlay}
              className="w-14 h-14 rounded-full flex items-center justify-center text-white active:scale-95 transition cursor-pointer"
              style={{ backgroundColor: activeAccent, boxShadow: `0 0 32px rgba(${theme.rgb}, 0.6)` }}
              aria-label="Play or Pause"
            >
              {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="w-11 h-11 rounded-full pulse-card flex items-center justify-center text-white/75 hover:text-white active:scale-95 transition cursor-pointer"
              aria-label="Next Track"
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* ---------------- #000000 OLED NIGHT CLOCK OVERLAY ---------------- */}
      {nightClock && (
        <div
          onClick={() => setNightClock(false)}
          className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-6 text-center cursor-pointer"
        >
          <div className="text-6xl font-mono tracking-wider text-white/35 tabular-nums">
            {nowClock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
          {sleepEndAt && (
            <div className="mt-3 text-xs font-mono tabular-nums" style={{ color: theme.soft, opacity: 0.65 }}>
              Sleep in {formatTime(Math.max(0, Math.ceil((sleepEndAt - nowClock.getTime()) / 1000)))}
            </div>
          )}
          <div className="mt-4 text-xs font-mono text-white/25">
            {currentTrack?.title} · Tap anywhere to exit
          </div>
        </div>
      )}

      {/* ---------------- AUTOMATIC 3-ACT OPENING SEQUENCE ---------------- */}
      {openingAct > 0 && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-6 text-center">
          <button
            type="button"
            onClick={() => setOpeningAct(0)}
            className="fixed top-5 right-5 px-3 py-1.5 rounded-xl bg-white/[0.06] text-[10px] font-mono uppercase tracking-[0.16em] text-white/60 cursor-pointer"
          >
            Skip
          </button>
          {openingAct === 1 && (
            <div className="flex flex-col items-center" style={{ animation: 'pulseDraw 0.8s ease forwards' }}>
              <PulseLogoMark accent={activeAccent} size={64} />
              <div className="mt-4 text-sm font-semibold tracking-[0.28em]">
                PULSE <span style={{ color: activeAccent }}>AUDIO</span>
              </div>
              <div className="mt-1.5 text-[10px] font-mono uppercase tracking-[0.22em] text-white/45">
                Private Mastering Rig
              </div>
            </div>
          )}
          {openingAct === 2 && weeklyAnthem.track && (
            <div className="flex flex-col items-center space-y-4" style={{ animation: 'pulseDraw 0.6s ease forwards' }}>
              <div className="text-[10px] font-mono uppercase tracking-[0.22em]" style={{ color: theme.soft }}>
                #1 Weekly Anthem
              </div>
              <div
                className="w-36 h-36 rounded-full overflow-hidden border-2 pulse-vinyl-spin shadow-2xl"
                style={{ borderColor: activeAccent, boxShadow: `0 0 40px rgba(${theme.rgb}, 0.4)` }}
              >
                <EditorialArtwork
                  type={weeklyAnthem.track.artType}
                  accent={activeAccent}
                  title={weeklyAnthem.track.title}
                  coverUrl={weeklyAnthem.track.coverUrl}
                  compact
                />
              </div>
              <div>
                <div className="text-lg font-semibold">{weeklyAnthem.track.title}</div>
                <div className="text-xs font-mono text-white/50">{weeklyAnthem.track.artist}</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ---------------- FLOATING HARDWARE TOAST (ABOVE PLAY BAR) ---------------- */}
      {toast && (
        <div
          className="fixed bottom-[174px] md:bottom-[104px] left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-zinc-900/95 border text-[11px] font-mono text-white shadow-xl pointer-events-none whitespace-nowrap"
          style={{ borderColor: `rgba(${theme.rgb}, 0.45)` }}
        >
          {toast}
        </div>
      )}

    </>
  );
}
