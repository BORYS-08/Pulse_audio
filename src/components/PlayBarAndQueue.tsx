import { ChevronDown, ChevronUp, Disc, ListMusic, Music, Pause, Play, Repeat, Shuffle, SkipBack, SkipForward, Sliders, Volume2, VolumeX, X } from 'lucide-react';
import type { AppViewContext } from '../types/appView';

export default function PlayBarAndQueue({ app }: { app: AppViewContext }) {
  const { tracks, queueIds, setQueueIds, currentTrackId, isPlaying, currentTime, duration, volume, setVolume, muted, setMuted, shuffle, setShuffle, repeatMode, setRepeatMode, loopA, loopB, activePage, setActivePage, showQueue, setShowQueue, triggerHaptic, currentTrack, theme, activeAccent, playTrackById, handleTogglePlay, handleSeek, handleNext, handlePrev, moveQueueItem, smartFillQueue, saveQueueAsPlaylist, clamp, formatTime, EditorialArtwork, WaveformScrubber } = app;
  return (
    <>
      {/* ---------------- CENTERED UP NEXT QUEUE POPOVER ---------------- */}
      {showQueue && (
        <div className="fixed inset-x-3 bottom-[168px] md:bottom-[98px] z-40 flex justify-center pointer-events-none">
          <div
            className="pointer-events-auto w-full max-w-md rounded-2xl bg-zinc-950/95 backdrop-blur-2xl border p-4 shadow-2xl space-y-3"
            style={{ borderColor: `rgba(${theme.rgb}, 0.42)` }}
          >
            <div className="flex items-center justify-between">
              <div className="text-xs font-mono uppercase tracking-[0.18em]" style={{ color: theme.soft }}>
                Up Next Queue · {queueIds.length}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={smartFillQueue}
                  className="px-2 py-1 rounded-lg bg-white/[0.06] text-[10px] font-mono text-white/75 cursor-pointer"
                >
                  Smart Fill
                </button>
                <button
                  type="button"
                  onClick={saveQueueAsPlaylist}
                  className="px-2 py-1 rounded-lg bg-white/[0.06] text-[10px] font-mono text-white/75 cursor-pointer"
                >
                  Save PL
                </button>
                <button
                  type="button"
                  onClick={() => setShowQueue(false)}
                  className="w-7 h-7 rounded-lg bg-white/[0.06] flex items-center justify-center text-white/70 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
              {queueIds.map((id, idx) => {
                const t = tracks.find((x) => x.id === id);
                if (!t) return null;
                const active = id === currentTrackId;
                return (
                  <div
                    key={`${id}-${idx}`}
                    className={`rounded-xl px-2.5 py-2 flex items-center gap-2.5 border ${
                      active ? 'bg-white/[0.08]' : 'bg-white/[0.02] border-white/5'
                    }`}
                    style={active ? { borderColor: activeAccent } : undefined}
                  >
                    <button
                      type="button"
                      onClick={() => playTrackById(t.id, true)}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div className="text-xs font-medium truncate">{t.title}</div>
                      <div className="text-[10px] font-mono text-white/45 truncate">{t.artist}</div>
                    </button>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveQueueItem(idx, -1)}
                        className="w-6 h-6 rounded flex items-center justify-center text-white/50 hover:text-white cursor-pointer"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveQueueItem(idx, 1)}
                        className="w-6 h-6 rounded flex items-center justify-center text-white/50 hover:text-white cursor-pointer"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setQueueIds((prev) => prev.filter((_, i) => i !== idx))}
                        className="w-6 h-6 rounded flex items-center justify-center text-white/45 hover:text-red-300 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ---------------- PERSISTENT ALIGNED PLAY BAR + MOBILE DOCK ---------------- */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-black/92 backdrop-blur-2xl border-t border-white/10 pb-[env(safe-area-inset-bottom)]">
        <div className="w-full h-[2px] bg-white/10">
          <div
            className="h-full transition-all duration-150"
            style={{
              width: `${duration > 0 ? clamp((currentTime / duration) * 100, 0, 100) : 0}%`,
              backgroundColor: activeAccent,
              boxShadow: `0 0 10px ${activeAccent}`,
            }}
          />
        </div>

        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5">
          {/* Mobile 2-Row Balanced Layout */}
          <div className="md:hidden space-y-2">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setActivePage('deck')}
                className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/15 shrink-0">
                  <EditorialArtwork
                    type={currentTrack?.artType}
                    accent={activeAccent}
                    title={currentTrack?.title}
                    coverUrl={currentTrack?.coverUrl}
                    compact
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{currentTrack?.title}</div>
                  <div className="text-[10px] font-mono text-white/50 truncate">{currentTrack?.artist}</div>
                </div>
              </button>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-white/75 active:scale-95 cursor-pointer"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="w-11 h-11 rounded-full flex items-center justify-center text-white active:scale-95 transition cursor-pointer"
                  style={{
                    backgroundColor: activeAccent,
                    boxShadow: `0 0 22px rgba(${theme.rgb}, 0.55)`,
                  }}
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-white/75 active:scale-95 cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowQueue((v) => !v)}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition cursor-pointer ${
                    showQueue ? 'pulse-btn-active' : 'bg-white/[0.05] text-white/70'
                  }`}
                >
                  <ListMusic className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="text-[10px] font-mono text-white/50 w-8 shrink-0">{formatTime(currentTime)}</span>
              <WaveformScrubber
                waveform={currentTrack?.waveform}
                currentTime={currentTime}
                duration={duration}
                accent={activeAccent}
                autoPins={currentTrack?.autoPins}
                loopA={loopA}
                loopB={loopB}
                onSeek={handleSeek}
              />
              <span className="text-[10px] font-mono text-white/50 w-8 text-right shrink-0">
                {formatTime(duration)}
              </span>
            </div>
          </div>

          {/* Desktop 3-Column Balanced Layout */}
          <div className="hidden md:grid grid-cols-12 items-center gap-4">
            <div className="col-span-3 flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setActivePage('deck')}
                className="w-11 h-11 rounded-xl overflow-hidden border border-white/15 shrink-0 cursor-pointer"
              >
                <EditorialArtwork
                  type={currentTrack?.artType}
                  accent={activeAccent}
                  title={currentTrack?.title}
                  coverUrl={currentTrack?.coverUrl}
                  compact
                />
              </button>
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">{currentTrack?.title}</div>
                <div className="text-[11px] font-mono text-white/50 truncate">{currentTrack?.artist}</div>
              </div>
            </div>

            <div className="col-span-6 flex flex-col items-center gap-1">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShuffle((v) => !v)}
                  className={`p-1.5 rounded-lg cursor-pointer ${shuffle ? '' : 'text-white/45 hover:text-white'}`}
                  style={shuffle ? { color: activeAccent } : undefined}
                >
                  <Shuffle className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={handlePrev} className="p-1.5 text-white/75 hover:text-white cursor-pointer">
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white active:scale-95 transition cursor-pointer"
                  style={{
                    backgroundColor: activeAccent,
                    boxShadow: `0 0 20px rgba(${theme.rgb}, 0.5)`,
                  }}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <button type="button" onClick={handleNext} className="p-1.5 text-white/75 hover:text-white cursor-pointer">
                  <SkipForward className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setRepeatMode((m) => (m === 'all' ? 'one' : m === 'one' ? 'off' : 'all'))}
                  className={`p-1.5 rounded-lg text-[10px] font-mono flex items-center gap-0.5 cursor-pointer ${
                    repeatMode !== 'off' ? '' : 'text-white/45 hover:text-white'
                  }`}
                  style={repeatMode !== 'off' ? { color: activeAccent } : undefined}
                >
                  <Repeat className="w-3.5 h-3.5" />
                  {repeatMode === 'one' && <span>1</span>}
                </button>
              </div>
              <div className="w-full flex items-center gap-2.5">
                <span className="text-[10px] font-mono text-white/45 w-8">{formatTime(currentTime)}</span>
                <WaveformScrubber
                  waveform={currentTrack?.waveform}
                  currentTime={currentTime}
                  duration={duration}
                  accent={activeAccent}
                  autoPins={currentTrack?.autoPins}
                  loopA={loopA}
                  loopB={loopB}
                  onSeek={handleSeek}
                />
                <span className="text-[10px] font-mono text-white/45 w-8 text-right">{formatTime(duration)}</span>
              </div>
            </div>

            <div className="col-span-3 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowQueue((v) => !v)}
                className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer ${
                  showQueue ? 'pulse-btn-active' : 'bg-white/[0.05] text-white/70 hover:text-white'
                }`}
              >
                <ListMusic className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setMuted((v) => !v)}
                className="text-white/65 hover:text-white cursor-pointer"
              >
                {muted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  setMuted(false);
                  setVolume(parseFloat(e.target.value));
                }}
                className="w-20 accent-violet-500 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Mobile Bottom 3-Tab Thumb-Zone Dock */}
        <nav className="md:hidden grid grid-cols-3 border-t border-white/[0.07] px-3 py-1.5">
          {[
            { id: 'deck', label: 'Deck', icon: Disc },
            { id: 'library', label: 'Library', icon: Music },
            { id: 'studio', label: 'Studio', icon: Sliders },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activePage === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  setActivePage(tab.id);
                }}
                className="py-1.5 flex flex-col items-center justify-center gap-0.5 text-[10px] font-mono uppercase tracking-[0.12em] cursor-pointer"
                style={{ color: active ? activeAccent : 'rgba(255,255,255,0.48)' }}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>


    </>
  );
}
