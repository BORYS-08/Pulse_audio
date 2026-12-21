import { Activity, Download, ListMusic, Pause, Pin, Play, Plus, Search, Trash2, Upload } from 'lucide-react';
import type { AppViewContext } from '../types/appView';

export default function LibraryView({ app }: { app: AppViewContext }) {
  const { prefs, pinnedFxMap, playlists, setPlaylists, tracks, queueIds, setQueueIds, currentTrackId, isPlaying, activePage, libraryTab, setLibraryTab, moodFilter, setMoodFilter, librarySearch, setLibrarySearch, newPlaylistName, setNewPlaylistName, playlistPickerTrackId, setPlaylistPickerTrackId, deleteConfirmId, isAnalyzing, setShowSettings, setSettingsSection, cloudSession, cloudSyncing, driveStatusMsg, cachingDriveId, vaultBytes, fileInputRef, showToast, currentTrack, theme, activeAccent, weeklyAnthem, filteredTracks, syncGoogleDriveLibrary, handleGoogleDriveSignIn, handleCacheDriveTrackOffline, playTrackById, handleScanUnanalyzed, handleDeleteLocalTrack, formatBytes, GoogleColorMark, CloudMark, RefreshMark, EditorialArtwork } = app;
  return (
    <>
        {activePage === 'library' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={librarySearch}
                  onChange={(e) => setLibrarySearch(e.target.value)}
                  placeholder="Search tracks, artists, BPM, mood..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-white/30"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl pulse-btn-active text-xs font-mono uppercase tracking-[0.12em] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" /> Import Audio
                </button>
                <button
                  type="button"
                  onClick={handleScanUnanalyzed}
                  disabled={isAnalyzing}
                  className="px-3.5 py-2.5 rounded-xl pulse-card text-xs font-mono uppercase tracking-[0.1em] text-white/75 hover:text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Activity className="w-3.5 h-3.5" /> {isAnalyzing ? 'Scanning...' : 'Scan BPM'}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-white/[0.04] border border-white/10">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'cloud', label: `Cloud Drive (${tracks.filter((t) => t.source === 'cloud').length})` },
                  { id: 'local', label: `Offline Vault (${tracks.filter((t) => t.source === 'local').length})` },
                  { id: 'playlists', label: 'Playlists' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setLibraryTab(t.id)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-mono transition cursor-pointer ${
                      libraryTab === t.id ? 'pulse-btn-active font-semibold' : 'text-white/55 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <span className="text-[10px] font-mono text-white/45">
                Offline Vault · {formatBytes(vaultBytes)}
              </span>
            </div>

            {/* Google Drive Zero-Trust Cloud Status Strip */}
            {(libraryTab === 'cloud' || libraryTab === 'all') && (
              <div className="pulse-card rounded-2xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <CloudMark className="w-4 h-4 shrink-0" style={{ color: cloudSession ? activeAccent : '#71717a' }} />
                  <div className="min-w-0">
                    <div className="text-xs font-medium truncate">
                      {cloudSession
                        ? `Google Drive Connected · ${cloudSession.email}`
                        : 'Google Drive Not Connected (Offline Local Mode)'}
                    </div>
                    <div className="text-[10px] font-mono text-white/45 truncate">
                      {driveStatusMsg ||
                        (cloudSession
                          ? `Folder: ${prefs.driveFolderName || 'PULSEAUDIO_LIBRARY'} · Read-Only RAM Token`
                          : 'Sign in with Google to stream your private Drive folder')}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {cloudSession ? (
                    <button
                      type="button"
                      disabled={cloudSyncing}
                      onClick={() => syncGoogleDriveLibrary()}
                      className="px-3 py-1.5 rounded-xl pulse-btn-active text-[10px] font-mono uppercase flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <RefreshMark className={`w-3 h-3 ${cloudSyncing ? 'animate-spin' : ''}`} />
                      {cloudSyncing ? 'Syncing...' : 'Sync Drive'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (prefs.googleClientId) handleGoogleDriveSignIn();
                        else {
                          setSettingsSection('storage');
                          setShowSettings(true);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl pulse-btn-active text-[10px] font-mono uppercase flex items-center gap-1.5 cursor-pointer"
                    >
                      <GoogleColorMark size={13} /> Connect Drive
                    </button>
                  )}
                </div>
              </div>
            )}

            {libraryTab !== 'playlists' && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {[
                  { id: 'all', label: 'All Vibes' },
                  { id: 'Late Night', label: 'Late Night' },
                  { id: 'High Energy', label: 'High Energy' },
                  { id: 'Deep Focus', label: 'Deep Focus' },
                  { id: 'pinned', label: 'Pinned FX' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMoodFilter(m.id)}
                    className={`px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-[0.12em] shrink-0 transition cursor-pointer ${
                      moodFilter === m.id ? 'pulse-btn-active' : 'pulse-card text-white/55 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            )}

            {libraryTab !== 'playlists' && weeklyAnthem.track && (
              <div
                className="rounded-2xl p-3.5 border flex items-center justify-between gap-3"
                style={{
                  background: `linear-gradient(120deg, rgba(${theme.rgb}, 0.16) 0%, rgba(255,255,255,0.02) 70%)`,
                  borderColor: `rgba(${theme.rgb}, 0.35)`,
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/15 shrink-0">
                    <EditorialArtwork
                      type={weeklyAnthem.track.artType}
                      accent={activeAccent}
                      title={weeklyAnthem.track.title}
                      coverUrl={weeklyAnthem.track.coverUrl}
                      compact
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[9px] font-mono uppercase tracking-[0.2em]" style={{ color: theme.soft }}>
                      #1 Weekly Anthem · {weeklyAnthem.plays > 0 ? `${weeklyAnthem.plays} Plays` : 'Ready to Spin'}
                    </div>
                    <div className="text-sm font-semibold truncate">{weeklyAnthem.track.title}</div>
                    <div className="text-[11px] font-mono text-white/55 truncate">
                      {weeklyAnthem.track.artist} · {weeklyAnthem.track.bpm} BPM
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => playTrackById(weeklyAnthem.track.id, true)}
                  className="px-3.5 py-2 rounded-xl pulse-btn-active text-[11px] font-mono uppercase tracking-[0.12em] shrink-0 cursor-pointer"
                >
                  Play
                </button>
              </div>
            )}

            {libraryTab === 'playlists' ? (
              <div className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newPlaylistName}
                    onChange={(e) => setNewPlaylistName(e.target.value)}
                    placeholder="New playlist name..."
                    className="flex-1 px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-white/35 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newPlaylistName.trim()) return;
                      setPlaylists((prev) => [
                        {
                          id: `pl-${Date.now()}`,
                          name: newPlaylistName.trim(),
                          trackIds: currentTrack ? [currentTrack.id] : [],
                        },
                        ...prev,
                      ]);
                      setNewPlaylistName('');
                      showToast('Created playlist');
                    }}
                    className="px-4 py-2 rounded-xl pulse-btn-active text-xs font-mono uppercase cursor-pointer"
                  >
                    Create
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {playlists.map((pl) => (
                    <div key={pl.id} className="pulse-card rounded-2xl p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold truncate">{pl.name}</div>
                        <div className="text-[11px] font-mono text-white/50">{pl.trackIds.length} tracks</div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {currentTrack && (
                          <button
                            type="button"
                            onClick={() => {
                              setPlaylists((prev) =>
                                prev.map((x) =>
                                  x.id === pl.id && !x.trackIds.includes(currentTrack.id)
                                    ? { ...x, trackIds: [...x.trackIds, currentTrack.id] }
                                    : x
                                )
                              );
                              showToast(`Added "${currentTrack.title}" to ${pl.name}`);
                            }}
                            className="px-2.5 py-2 rounded-xl bg-white/[0.06] text-[10px] font-mono text-white/75 hover:text-white cursor-pointer"
                          >
                            + Current
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            if (!pl.trackIds.length) {
                              showToast('Playlist is empty');
                              return;
                            }
                            setQueueIds(pl.trackIds);
                            playTrackById(pl.trackIds[0], true);
                            showToast(`Playing ${pl.name}`);
                          }}
                          className="px-3.5 py-2 rounded-xl pulse-btn-active text-xs font-mono uppercase cursor-pointer"
                        >
                          Play
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPlaylists((prev) => prev.filter((x) => x.id !== pl.id));
                            showToast(`Deleted "${pl.name}"`);
                          }}
                          className="w-8 h-8 rounded-xl bg-white/[0.05] flex items-center justify-center text-white/45 hover:text-red-300 cursor-pointer"
                          aria-label={`Delete ${pl.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {filteredTracks.map((t) => {
                  const active = t.id === currentTrackId;
                  return (
                    <div
                      key={t.id}
                      className={`rounded-2xl p-3 flex flex-col gap-2 transition border ${
                        active ? 'bg-white/[0.07]' : 'pulse-card hover:bg-white/[0.05]'
                      }`}
                      style={active ? { borderColor: activeAccent } : undefined}
                    >
                      <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => playTrackById(t.id, true)}
                        className="w-12 h-12 rounded-xl overflow-hidden border border-white/15 shrink-0 relative cursor-pointer"
                      >
                        <EditorialArtwork
                          type={t.artType}
                          accent={activeAccent}
                          title={t.title}
                          coverUrl={t.coverUrl}
                          compact
                        />
                        {active && (
                          <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
                            {isPlaying ? <Pause className="w-4 h-4 text-white" /> : <Play className="w-4 h-4 text-white" />}
                          </div>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => playTrackById(t.id, true)}
                        className="min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-medium truncate">{t.title}</span>
                          {pinnedFxMap[t.id] && <Pin className="w-3 h-3 shrink-0" style={{ color: activeAccent }} />}
                        </div>
                        <div className="text-[11px] font-mono text-white/50 truncate">
                          {t.artist} · {t.bpm} BPM · {t.musicalKey}
                        </div>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="px-1.5 py-0.5 rounded bg-white/[0.06] text-[9px] font-mono uppercase text-white/60">
                            {t.source === 'cloud'
                              ? t.cachedOffline
                                ? 'DRIVE · CACHED'
                                : 'GOOGLE DRIVE'
                              : t.source === 'local'
                              ? 'OFFLINE'
                              : 'DEMO'}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-white/[0.05] text-[9px] font-mono text-white/50">
                            {t.mood}
                          </span>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        {t.source === 'cloud' && !t.cachedOffline && (
                          <button
                            type="button"
                            disabled={cachingDriveId === t.id}
                            onClick={() => handleCacheDriveTrackOffline(t)}
                            className="w-8 h-8 rounded-lg bg-white/[0.05] flex items-center justify-center text-white/65 hover:text-white cursor-pointer disabled:opacity-40"
                            aria-label="Save Drive Track Offline"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setPlaylistPickerTrackId((cur) => (cur === t.id ? null : t.id))
                          }
                          className={`w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer ${
                            playlistPickerTrackId === t.id
                              ? 'pulse-btn-active'
                              : 'bg-white/[0.05] text-white/65 hover:text-white'
                          }`}
                          aria-label="Add to Playlist"
                        >
                          <ListMusic className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!queueIds.includes(t.id)) {
                              setQueueIds((prev) => [...prev, t.id]);
                              showToast(`Queued ${t.title}`);
                            } else {
                              showToast('Already in Queue');
                            }
                          }}
                          className="w-8 h-8 rounded-lg bg-white/[0.05] flex items-center justify-center text-white/65 hover:text-white cursor-pointer"
                          aria-label="Add to Queue"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                        {t.source === 'local' && (
                          <button
                            type="button"
                            onClick={() => handleDeleteLocalTrack(t)}
                            className={`px-2 h-8 rounded-lg text-[10px] font-mono flex items-center justify-center cursor-pointer ${
                              deleteConfirmId === t.id
                                ? 'bg-red-500/30 border border-red-400 text-red-100'
                                : 'bg-white/[0.05] text-white/55 hover:text-red-300'
                            }`}
                          >
                            {deleteConfirmId === t.id ? 'Sure?' : <Trash2 className="w-3.5 h-3.5" />}
                          </button>
                        )}
                      </div>
                      </div>

                      {playlistPickerTrackId === t.id && (
                        <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-1.5">
                          <span className="text-[9px] font-mono uppercase text-white/45 mr-1">Add to:</span>
                          {playlists.length === 0 ? (
                            <span className="text-[10px] font-mono text-white/40">Create a playlist first</span>
                          ) : (
                            playlists.map((pl) => {
                              const already = pl.trackIds.includes(t.id);
                              return (
                                <button
                                  key={pl.id}
                                  type="button"
                                  onClick={() => {
                                    setPlaylists((prev) =>
                                      prev.map((x) =>
                                        x.id === pl.id
                                          ? {
                                              ...x,
                                              trackIds: already
                                                ? x.trackIds.filter((id) => id !== t.id)
                                                : [...x.trackIds, t.id],
                                            }
                                          : x
                                      )
                                    );
                                    showToast(already ? `Removed from ${pl.name}` : `Added to ${pl.name}`);
                                  }}
                                  className={`px-2 py-0.5 rounded-lg text-[10px] font-mono cursor-pointer ${
                                    already ? 'pulse-btn-active' : 'bg-white/[0.05] text-white/70'
                                  }`}
                                >
                                  {already ? '✓ ' : '+ '}
                                  {pl.name}
                                </button>
                              );
                            })
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}


    </>
  );
}
