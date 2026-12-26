import { Activity, Battery, Check, Clock, Copy, Cpu, Download, Headphones, Lock, Moon, RotateCcw, Settings, Shield, Sparkles, Unlock, Upload, X } from 'lucide-react';
import type { AppViewContext } from '../types/appView';

export default function SettingsVault({ app }: { app: AppViewContext }) {
  const { prefs, setPrefs, setDsp, setPinnedFxMap, tracks, setTracks, setQueueIds, setCurrentTrackId, setIsPlaying, showSettings, setShowSettings, settingsSection, setSettingsSection, settingsSearch, setSettingsSearch, setNightClock, setOpeningAct, setLocked, firebaseUser, isFirebaseConfigured, offlineMode, handleFirebaseSignOut, cloudSession, setCloudSession, cloudSyncing, driveAuthBusy, clientIdDraft, setClientIdDraft, ownerEmailDraft, setOwnerEmailDraft, securityEvents, setSecurityEvents, pinDraft, setPinDraft, bioSupported, bioBusy, factoryConfirm, setFactoryConfirm, wipeVaultConfirm, setWipeVaultConfirm, vaultBytes, setVaultBytes, persistGranted, batteryInfo, sleepEndAt, setSleepEndAt, sleepFinishTrack, setSleepFinishTrack, nowClock, engineRef, driveTokenRef, memoryBlobsRef, memoryBlobOrderRef, triggerHaptic, showToast, updateSecurityPrefs, effectivePowerTier, theme, activeAccent, hasVaultSecurity, showOwnerInfo, handleEnrollBiometric, handleSaveSecurePin, logSecurityEvent, syncGoogleDriveLibrary, handleGoogleDriveSignIn, handlePanicRevokeAndLock, applyMasterRigPreset, handleExportConfig, handleCopyConfig, handleImportConfig, COLOR_THEMES, COLOR_THEME_ORDER, SPECTRUM_PALETTES, DEVICE_PROFILES, DEFAULT_PREFS, DEFAULT_DSP, DEMO_TRACK_SEEDS, hslToHex, clamp, formatTime, formatBytes, STORAGE_KEYS, vaultClearAll, FingerprintMark, GoogleColorMark, CloudMark, LogoutMark, HardwareToggle, TactileSlider } = app;
  return (
    <>
      {/* ---------------- ENTERPRISE 6-SECTION SETTINGS VAULT ---------------- */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xl flex items-end md:items-center justify-center p-0 md:p-6">
          <div className="w-full max-w-4xl h-[90dvh] md:h-[82dvh] rounded-t-3xl md:rounded-3xl bg-zinc-950 border border-white/15 flex flex-col overflow-hidden">
            {/* Settings Header + 3 Master Rig Presets */}
            <div className="p-4 border-b border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Settings className="w-4 h-4" style={{ color: activeAccent }} />
                  <span className="text-xs font-mono uppercase tracking-[0.2em]">Settings Vault</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSettings(false)}
                  className="w-8 h-8 rounded-xl bg-white/[0.06] flex items-center justify-center text-white/75 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <div className="grid grid-cols-3 gap-1.5 flex-1">
                  {[
                    { id: 'flagship', label: 'Flagship', sub: '60Hz · Full' },
                    { id: 'balanced', label: 'Balanced', sub: '30Hz · Auto' },
                    { id: 'minimal', label: 'Minimal', sub: 'Pure · Saver' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyMasterRigPreset(p.id)}
                      className={`py-1.5 px-2 rounded-xl text-[10px] font-mono uppercase tracking-[0.1em] transition cursor-pointer ${
                        prefs.rigPreset === p.id
                          ? 'pulse-btn-active font-semibold'
                          : 'bg-white/[0.04] border border-white/10 text-white/60 hover:text-white'
                      }`}
                    >
                      <div>{p.label}</div>
                      <div className="text-[8px] opacity-60 normal-case">{p.sub}</div>
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={settingsSearch}
                  onChange={(e) => setSettingsSearch(e.target.value)}
                  placeholder="Search settings..."
                  className="sm:w-44 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder:text-white/35 focus:outline-none"
                />
              </div>
            </div>

            {/* Two-Pane Body */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
              <div className="flex md:flex-col gap-1 p-2 border-b md:border-b-0 md:border-r border-white/10 overflow-x-auto md:w-52 shrink-0">
                {[
                  { id: 'audio', label: 'Audio', icon: Headphones },
                  { id: 'display', label: 'Colors & UI', icon: Sparkles },
                  { id: 'hardware', label: 'Device', icon: Cpu },
                  { id: 'power', label: 'Power & Sleep', icon: Battery },
                  { id: 'storage', label: 'Security & Vault', icon: Shield },
                  { id: 'telemetry', label: 'Owner & Backup', icon: Activity },
                ].map((s) => {
                  const Icon = s.icon;
                  const active = settingsSection === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSettingsSection(s.id)}
                      className={`px-3 py-2 rounded-xl text-[11px] font-mono flex items-center gap-2 shrink-0 transition cursor-pointer ${
                        active ? 'pulse-btn-active font-semibold' : 'text-white/55 hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{s.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3.5">
                {(() => {
                  const q = settingsSearch.trim().toLowerCase();
                  const showSec = (id: string, keywords: string[]) =>
                    q ? keywords.some((k) => k.includes(q) || q.includes(k)) : settingsSection === id;

                  return (
                    <>
                {/* 1. AUDIO & MASTERING */}
                {showSec('audio', ['audio', 'eq', 'hpf', 'crossfade', 'limiter', 'balance', 'bluetooth', 'loudness', 'iem', 'speaker']) && (
                  <div className="space-y-3">
                    <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-white/45">
                      Output Device Profiles
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.values(DEVICE_PROFILES).map((prof) => (
                        <button
                          key={prof.id}
                          type="button"
                          onClick={() => {
                            setPrefs((p) => ({
                              ...p,
                              deviceProfile: prof.id,
                              hpfHz: prof.hpf,
                              btLyricsOffsetMs: prof.btOffset,
                            }));
                            setDsp((d) => ({ ...d, eq: [...prof.eq] }));
                            showToast(`Profile · ${prof.label}`);
                          }}
                          className={`p-2.5 rounded-xl text-left text-xs font-mono cursor-pointer ${
                            prefs.deviceProfile === prof.id ? 'pulse-btn-active' : 'pulse-card text-white/65'
                          }`}
                        >
                          <div>{prof.label}</div>
                          <div className="text-[10px] opacity-65">HPF {prof.hpf}Hz</div>
                        </button>
                      ))}
                    </div>

                    <div className="pulse-card rounded-2xl p-3.5 space-y-3">
                      <TactileSlider
                        label="HPF Rumble Cutoff"
                        value={prefs.hpfHz}
                        min={20}
                        max={120}
                        step={5}
                        accent={activeAccent}
                        displayValue={`${prefs.hpfHz} Hz`}
                        onChange={(v) => setPrefs((p) => ({ ...p, hpfHz: v }))}
                      />
                      <TactileSlider
                        label="Dual-Deck Crossfade"
                        value={prefs.crossfadeSec}
                        min={0}
                        max={8}
                        step={0.5}
                        accent={activeAccent}
                        displayValue={`${prefs.crossfadeSec.toFixed(1)} s`}
                        onChange={(v) => setPrefs((p) => ({ ...p, crossfadeSec: v }))}
                      />
                      <TactileSlider
                        label="Brickwall Limiter Ceiling"
                        value={prefs.limiterCeiling}
                        min={-6}
                        max={0}
                        step={0.5}
                        accent={activeAccent}
                        displayValue={`${prefs.limiterCeiling.toFixed(1)} dB`}
                        onChange={(v) => setPrefs((p) => ({ ...p, limiterCeiling: v }))}
                      />
                      <TactileSlider
                        label="Stereo Balance (L / R)"
                        value={prefs.balance}
                        min={-1}
                        max={1}
                        step={0.05}
                        accent={activeAccent}
                        displayValue={
                          prefs.balance === 0
                            ? 'Center'
                            : prefs.balance < 0
                            ? `L ${Math.round(-prefs.balance * 100)}%`
                            : `R ${Math.round(prefs.balance * 100)}%`
                        }
                        onChange={(v) => setPrefs((p) => ({ ...p, balance: v }))}
                      />
                      <TactileSlider
                        label="Bluetooth Lyrics Offset"
                        value={prefs.btLyricsOffsetMs}
                        min={-300}
                        max={300}
                        step={10}
                        accent={activeAccent}
                        displayValue={`${prefs.btLyricsOffsetMs > 0 ? '+' : ''}${prefs.btLyricsOffsetMs} ms`}
                        onChange={(v) => setPrefs((p) => ({ ...p, btLyricsOffsetMs: v }))}
                      />
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs text-white/80">Auto-Level Loudness Normalization</span>
                        <HardwareToggle
                          checked={prefs.autoLevel}
                          onChange={(v) => setPrefs((p) => ({ ...p, autoLevel: v }))}
                          accent={activeAccent}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. APPEARANCE & COLOR CUSTOMIZATION (ALL COLOR COMBINATIONS + CUSTOM PICKER) */}
                {showSec('display', ['color', 'theme', 'purple', 'gold', 'blue', 'green', 'red', 'oled', 'aura', 'vinyl', 'fps', 'lyric', 'boot', 'spectrum']) && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-white/45">
                        12 Curated Color Combinations
                      </span>
                      <span className="text-[10px] font-mono" style={{ color: theme.soft }}>
                        Active · {theme.label}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {COLOR_THEME_ORDER.map((key) => {
                        const sh = COLOR_THEMES[key];
                        const active = prefs.purpleShade === key && !prefs.lyricReactive;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => {
                              triggerHaptic(10);
                              setPrefs((p) => ({ ...p, purpleShade: key, lyricReactive: false }));
                              showToast(`Theme · ${sh.name}`);
                            }}
                            className={`px-3 py-2 rounded-xl text-left text-[11px] font-mono flex items-center gap-2 transition cursor-pointer ${
                              active ? 'pulse-btn-active font-semibold' : 'pulse-card text-white/70 hover:text-white'
                            }`}
                          >
                            <span
                              className="w-3 h-3 rounded-full shrink-0"
                              style={{ backgroundColor: sh.accent, boxShadow: `0 0 8px ${sh.accent}` }}
                            />
                            <span className="truncate">{sh.name}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Interactive Full-Spectrum Color Combination Studio */}
                    <div className="pulse-card rounded-2xl p-3.5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs text-white">Custom Color Spectrum</div>
                          <div className="text-[10px] font-mono text-white/45">
                            Slide for any primary + secondary combination
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-5 h-5 rounded-full border border-white/25"
                            style={{ backgroundColor: prefs.customAccentHex || '#8b5cf6' }}
                          />
                          <span
                            className="w-5 h-5 rounded-full border border-white/25 -ml-2"
                            style={{ backgroundColor: prefs.customSecondaryHex || '#38bdf8' }}
                          />
                        </div>
                      </div>

                      {/* Primary Hue Full Rainbow Spectrum Bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] font-mono text-white/55">
                          <span>Primary Spectrum Hue</span>
                          <span className="uppercase">{prefs.customAccentHex || '#8b5cf6'}</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={360}
                          step={1}
                          value={prefs.customHue ?? 262}
                          onChange={(e) => {
                            const h = Number(e.target.value);
                            const hex = hslToHex(h, prefs.customSat ?? 84, prefs.customLight ?? 64);
                            setPrefs((p) => ({
                              ...p,
                              customHue: h,
                              customAccentHex: hex,
                              purpleShade: 'custom',
                              lyricReactive: false,
                            }));
                          }}
                          className="w-full h-3.5 rounded-full appearance-none cursor-pointer"
                          style={{
                            background:
                              'linear-gradient(90deg, #ff2e63 0%, #f97316 17%, #facc15 33%, #10b981 50%, #38bdf8 67%, #8b5cf6 83%, #ff2e63 100%)',
                          }}
                        />
                      </div>

                      {/* Saturation & Vibrance */}
                      <div className="grid grid-cols-2 gap-3">
                        <TactileSlider
                          label="Saturation"
                          value={prefs.customSat ?? 84}
                          min={20}
                          max={100}
                          step={1}
                          accent={activeAccent}
                          displayValue={`${prefs.customSat ?? 84}%`}
                          onChange={(sat) => {
                            const hex = hslToHex(prefs.customHue ?? 262, sat, prefs.customLight ?? 64);
                            setPrefs((p) => ({
                              ...p,
                              customSat: sat,
                              customAccentHex: hex,
                              purpleShade: 'custom',
                              lyricReactive: false,
                            }));
                          }}
                        />
                        <TactileSlider
                          label="Luminance"
                          value={prefs.customLight ?? 64}
                          min={35}
                          max={80}
                          step={1}
                          accent={activeAccent}
                          displayValue={`${prefs.customLight ?? 64}%`}
                          onChange={(light) => {
                            const hex = hslToHex(prefs.customHue ?? 262, prefs.customSat ?? 84, light);
                            setPrefs((p) => ({
                              ...p,
                              customLight: light,
                              customAccentHex: hex,
                              purpleShade: 'custom',
                              lyricReactive: false,
                            }));
                          }}
                        />
                      </div>

                      {/* Secondary Accent Hue Bar (Dual-Tone Aura & Spectrum Blend) */}
                      <div className="space-y-1 pt-1 border-t border-white/10">
                        <div className="flex justify-between text-[10px] font-mono text-white/55">
                          <span>Secondary Blend Hue (Aura & Spectrum)</span>
                          <span className="uppercase">{prefs.customSecondaryHex || '#38bdf8'}</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={360}
                          step={1}
                          value={prefs.customSecHue ?? 199}
                          onChange={(e) => {
                            const h = Number(e.target.value);
                            const hex = hslToHex(h, 88, 62);
                            setPrefs((p) => ({
                              ...p,
                              customSecHue: h,
                              customSecondaryHex: hex,
                              purpleShade: 'custom',
                              lyricReactive: false,
                            }));
                          }}
                          className="w-full h-3 rounded-full appearance-none cursor-pointer"
                          style={{
                            background:
                              'linear-gradient(90deg, #ff2e63 0%, #f97316 17%, #facc15 33%, #10b981 50%, #38bdf8 67%, #8b5cf6 83%, #ff2e63 100%)',
                          }}
                        />
                      </div>

                      {/* Spectrum Visualizer Color Combination Selector */}
                      <div className="space-y-1.5 pt-1 border-t border-white/10">
                        <div className="text-[10px] font-mono text-white/55">Spectrum Visualizer Palette</div>
                        <div className="flex flex-wrap gap-1.5">
                          {SPECTRUM_PALETTES.map((sp) => (
                            <button
                              key={sp.id}
                              type="button"
                              onClick={() => {
                                triggerHaptic(8);
                                setPrefs((p) => ({ ...p, spectrumPalette: sp.id }));
                                showToast(`Spectrum · ${sp.label}`);
                              }}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-mono cursor-pointer ${
                                (prefs.spectrumPalette || 'dual') === sp.id
                                  ? 'pulse-btn-active'
                                  : 'bg-white/[0.05] text-white/60'
                              }`}
                            >
                              {sp.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Display & Motion Controls */}
                    <div className="pulse-card rounded-2xl p-3.5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs text-white">Lyric-Reactive Mystery Theme</div>
                          <div className="text-[10px] font-mono text-white/45">
                            Surprise color shifts on each lyric line
                          </div>
                        </div>
                        <HardwareToggle
                          checked={prefs.lyricReactive}
                          onChange={(v) => setPrefs((p) => ({ ...p, lyricReactive: v }))}
                          accent={activeAccent}
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-white">True #000000 Pure OLED Black</span>
                        <HardwareToggle
                          checked={prefs.pureOled}
                          onChange={(v) => setPrefs((p) => ({ ...p, pureOled: v }))}
                          accent={activeAccent}
                        />
                      </div>
                      <TactileSlider
                        label="Ambient Aura Intensity"
                        value={prefs.auraIntensity}
                        min={0}
                        max={1}
                        step={0.02}
                        accent={activeAccent}
                        displayValue={`${Math.round(prefs.auraIntensity * 100)}%`}
                        onChange={(v) => setPrefs((p) => ({ ...p, auraIntensity: v }))}
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-white">Vinyl Platter Speed</span>
                        <div className="flex gap-1.5">
                          {[33.3, 45].map((rpm) => (
                            <button
                              key={rpm}
                              type="button"
                              onClick={() => setPrefs((p) => ({ ...p, rpm }))}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-mono cursor-pointer ${
                                prefs.rpm === rpm ? 'pulse-btn-active' : 'bg-white/[0.05] text-white/60'
                              }`}
                            >
                              {rpm} RPM
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-white">Spectrum RTA Cap</span>
                        <div className="flex gap-1.5">
                          {[60, 30].map((fps) => (
                            <button
                              key={fps}
                              type="button"
                              onClick={() => setPrefs((p) => ({ ...p, spectrumFps: fps }))}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-mono cursor-pointer ${
                                prefs.spectrumFps === fps ? 'pulse-btn-active' : 'bg-white/[0.05] text-white/60'
                              }`}
                            >
                              {fps} FPS
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-white">3-Act Cinematic Opening</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setShowSettings(false);
                              setOpeningAct(1);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-white/[0.06] text-[10px] font-mono text-white/75 cursor-pointer"
                          >
                            Replay
                          </button>
                          <HardwareToggle
                            checked={prefs.bootOpening}
                            onChange={(v) => setPrefs((p) => ({ ...p, bootOpening: v }))}
                            accent={activeAccent}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. HARDWARE & INPUT */}
                {showSec('hardware', ['hardware', 'device', 'haptic', 'media', 'originos', 'neo']) && (
                  <div className="space-y-3">
                    <div className="pulse-card rounded-2xl p-3.5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-white">Haptic Feedback</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => triggerHaptic([12, 30, 12])}
                            className="px-2.5 py-1 rounded-lg bg-white/[0.06] text-[10px] font-mono text-white/75 cursor-pointer"
                          >
                            Test
                          </button>
                          <HardwareToggle
                            checked={prefs.haptics}
                            onChange={(v) => setPrefs((p) => ({ ...p, haptics: v }))}
                            accent={activeAccent}
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-white">Lock-Screen Media Controls</span>
                        <HardwareToggle
                          checked={prefs.mediaSession}
                          onChange={(v) => setPrefs((p) => ({ ...p, mediaSession: v }))}
                          accent={activeAccent}
                        />
                      </div>
                    </div>

                    {showOwnerInfo && (
                      <div className="pulse-card rounded-2xl p-3.5 space-y-2.5">
                        <div className="text-[10px] font-mono uppercase tracking-[0.16em]" style={{ color: theme.soft }}>
                          Owner · OriginOS 6 Survival Checklist
                        </div>
                        {[
                          'Background power consumption -> Allow',
                          'App Battery -> Unrestricted (disable auto-pause)',
                          'Lock PULSE AUDIO app card in Recents',
                        ].map((step, idx) => {
                          const done = Boolean(prefs.originChecklist?.[idx]);
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() =>
                                setPrefs((p) => {
                                  const arr = [...(p.originChecklist || [false, false, false])];
                                  arr[idx] = !arr[idx];
                                  return { ...p, originChecklist: arr };
                                })
                              }
                              className="w-full flex items-center gap-2.5 text-left text-xs text-white/80 cursor-pointer"
                            >
                              <span
                                className="w-4 h-4 rounded border flex items-center justify-center shrink-0"
                                style={{
                                  borderColor: done ? activeAccent : 'rgba(255,255,255,0.25)',
                                  backgroundColor: done ? activeAccent : 'transparent',
                                }}
                              >
                                {done && <Check className="w-3 h-3 text-white" />}
                              </span>
                              <span className={done ? 'line-through text-white/45' : ''}>{step}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* 4. POWER & SLEEP */}
                {showSec('power', ['power', 'battery', 'sleep', 'clock', 'night', 'eco', 'saver']) && (
                  <div className="space-y-3">
                    <div className="pulse-card rounded-2xl p-3.5 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-white/80">Power Tier</span>
                        <span className="text-[10px] font-mono uppercase" style={{ color: theme.soft }}>
                          {effectivePowerTier} · {Math.round(batteryInfo.level * 100)}%
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-1.5">
                        {['auto', 'full', 'eco', 'saver'].map((tier) => (
                          <button
                            key={tier}
                            type="button"
                            onClick={() => setPrefs((p) => ({ ...p, powerTier: tier }))}
                            className={`py-1.5 rounded-xl text-[10px] font-mono uppercase cursor-pointer ${
                              prefs.powerTier === tier ? 'pulse-btn-active' : 'bg-white/[0.05] text-white/60'
                            }`}
                          >
                            {tier}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pulse-card rounded-2xl p-3.5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5" style={{ color: activeAccent }} />
                          Sleep Timer & OLED Night Clock
                        </span>
                        {(sleepEndAt || sleepFinishTrack) && (
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono tabular-nums" style={{ color: theme.soft }}>
                              {sleepEndAt
                                ? formatTime(Math.max(0, Math.ceil((sleepEndAt - nowClock.getTime()) / 1000)))
                                : 'Track End'}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setSleepEndAt(null);
                                setSleepFinishTrack(false);
                                engineRef.current.resetSleepWindDown();
                                showToast('Sleep Timer cancelled');
                              }}
                              className="text-[10px] font-mono text-red-300 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {[15, 30, 45, 60].map((mins) => (
                          <button
                            key={mins}
                            type="button"
                            onClick={() => {
                              setSleepFinishTrack(false);
                              setSleepEndAt(Date.now() + mins * 60 * 1000);
                              showToast(`Sleep Timer · ${mins} min`);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-[11px] font-mono text-white/75 hover:text-white cursor-pointer"
                          >
                            {mins}m
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            setSleepEndAt(null);
                            setSleepFinishTrack(true);
                            showToast('Sleep Timer · End of Track');
                          }}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-mono cursor-pointer ${
                            sleepFinishTrack ? 'pulse-btn-active' : 'bg-white/[0.05] border border-white/10 text-white/75'
                          }`}
                        >
                          Track End
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-white/80">45s Gradual Audio Wind-Down</span>
                        <HardwareToggle
                          checked={prefs.sleepWindDown}
                          onChange={(v) => setPrefs((p) => ({ ...p, sleepWindDown: v }))}
                          accent={activeAccent}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setShowSettings(false);
                          setNightClock(true);
                        }}
                        className="w-full py-2 rounded-xl pulse-btn-active text-[11px] font-mono uppercase tracking-[0.14em] flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Moon className="w-3.5 h-3.5" /> Launch #000000 Night Clock
                      </button>
                    </div>
                  </div>
                )}

                {/* 5. SECURITY & VAULT */}
                {showSec('storage', ['security', 'vault', 'google', 'drive', 'pin', 'fingerprint', 'lock', 'privacy', 'offline', 'id3', 'lyrics']) && (
                  <div className="space-y-3">
                    {/* Fix 6: Restored Offline Vault & Privacy Controls */}
                    <div className="pulse-card rounded-2xl p-3.5 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold">Offline Music Vault & Privacy</span>
                        <span className="text-[10px] font-mono text-white/55">
                          {formatBytes(vaultBytes)} / {prefs.vaultCapGb} GB {persistGranted ? '· Persistent' : ''}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${clamp((vaultBytes / ((prefs.vaultCapGb || 10) * 1024 * 1024 * 1024)) * 100, 2, 100)}%`,
                            backgroundColor: activeAccent,
                          }}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-white/80">Auto-Read Cover Art & Tags (ID3)</span>
                        <HardwareToggle
                          checked={prefs.autoId3}
                          onChange={(v) => setPrefs((p) => ({ ...p, autoId3: v }))}
                          accent={activeAccent}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-white/80">Online Synced Lyrics Lookup (LRCLIB)</span>
                        <HardwareToggle
                          checked={prefs.autoLrclib}
                          onChange={(v) => setPrefs((p) => ({ ...p, autoLrclib: v }))}
                          accent={activeAccent}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!wipeVaultConfirm) {
                            setWipeVaultConfirm(true);
                            setTimeout(() => setWipeVaultConfirm(false), 3500);
                            return;
                          }
                          engineRef.current?.stopAndClear();
                          setIsPlaying(false);
                          await vaultClearAll();
                          memoryBlobsRef.current = {};
                          memoryBlobOrderRef.current = [];
                          setVaultBytes(0);
                          setTracks((prev) => prev.filter((t) => t.source === 'demo'));
                          setQueueIds(DEMO_TRACK_SEEDS.map((s) => s.id));
                          setCurrentTrackId(DEMO_TRACK_SEEDS[0].id);
                          setWipeVaultConfirm(false);
                          showToast('Offline Vault cleared');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-red-500/15 border border-red-400/30 text-[10px] font-mono text-red-200 cursor-pointer"
                      >
                        {wipeVaultConfirm ? 'Tap Again to Wipe Local Vault' : 'Wipe Offline Vault'}
                      </button>
                    </div>

                    {/* Firebase Cloud Sync & Per-User Vault Status */}
                    <div className="pulse-card rounded-2xl p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-semibold flex items-center gap-2">
                          <CloudMark className="w-3.5 h-3.5" style={{ color: activeAccent }} />
                          Firebase Cloud Vault & Sync
                        </div>
                        <span
                          className="px-2 py-0.5 rounded-md text-[9px] font-mono uppercase"
                          style={{
                            backgroundColor: firebaseUser
                              ? `rgba(${theme.rgb}, 0.2)`
                              : 'rgba(255,255,255,0.06)',
                            color: firebaseUser ? theme.soft : 'rgba(255,255,255,0.55)',
                          }}
                        >
                          {firebaseUser
                            ? 'Cloud Synced'
                            : offlineMode
                            ? 'Offline Vault'
                            : isFirebaseConfigured
                            ? 'Signed Out'
                            : 'Local Only'}
                        </span>
                      </div>

                      <div className="rounded-xl bg-white/[0.03] border border-white/10 p-2.5 space-y-1 text-[10px] font-mono">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-white/45">Account</span>
                          <span className="text-white/85 truncate">
                            {firebaseUser ? firebaseUser.email || firebaseUser.uid : 'Offline Local Session'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-white/45">IndexedDB</span>
                          <span className="text-white/70 truncate">
                            PulseAudioVaultDB_{firebaseUser?.uid || 'offline'}
                          </span>
                        </div>
                        {firebaseUser && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-white/45">Firestore</span>
                            <span className="truncate" style={{ color: theme.soft }}>
                              /artifacts/pulse-audio/users/{firebaseUser.uid.slice(0, 8)}…/state/rig
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {firebaseUser ? (
                          <button
                            type="button"
                            onClick={() => {
                              setShowSettings(false);
                              void handleFirebaseSignOut();
                            }}
                            className="px-3 py-1.5 rounded-xl bg-white/[0.06] border border-white/15 text-[10px] font-mono text-white/80 hover:text-white flex items-center gap-1.5 cursor-pointer"
                          >
                            <LogoutMark className="w-3 h-3" />
                            Sign Out Cloud Rig
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setShowSettings(false);
                              setLocked(true);
                            }}
                            className="px-3 py-1.5 rounded-xl pulse-btn-active text-[10px] font-mono uppercase cursor-pointer"
                          >
                            {isFirebaseConfigured ? 'Open Cloud Sign-In' : 'Open Auth Gate'}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Google Login & Zero-Trust Drive Access Control */}
                    <div className="pulse-card rounded-2xl p-3.5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-semibold flex items-center gap-2">
                          <CloudMark className="w-3.5 h-3.5" style={{ color: activeAccent }} />
                          Google Login & Cloud Drive Security
                        </div>
                        <span
                          className="px-2 py-0.5 rounded-md text-[9px] font-mono uppercase"
                          style={{
                            backgroundColor: cloudSession ? `rgba(${theme.rgb}, 0.2)` : 'rgba(255,255,255,0.06)',
                            color: cloudSession ? theme.soft : 'rgba(255,255,255,0.5)',
                          }}
                        >
                          {cloudSession ? 'RAM Token Live' : 'Disconnected'}
                        </span>
                      </div>

                      {cloudSession && (
                        <div className="rounded-xl bg-white/[0.03] border border-white/10 p-2.5 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-medium truncate">{cloudSession.name}</div>
                            <div className="text-[10px] font-mono text-white/50 truncate">
                              {cloudSession.email} · Scope: drive.readonly
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => syncGoogleDriveLibrary()}
                            disabled={cloudSyncing}
                            className="px-2.5 py-1.5 rounded-lg pulse-btn-active text-[10px] font-mono uppercase shrink-0 cursor-pointer"
                          >
                            {cloudSyncing ? '...' : 'Sync'}
                          </button>
                        </div>
                      )}

                      <div className="space-y-2">
                        <div className="text-[10px] font-mono text-white/50">
                          Owner Google Email Allowlist (Blocks All Other Accounts)
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="email"
                            value={ownerEmailDraft}
                            onChange={(e) => setOwnerEmailDraft(e.target.value)}
                            placeholder="yourname@gmail.com"
                            className="flex-1 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-xs text-white placeholder:text-white/30"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              updateSecurityPrefs({ ownerEmail: ownerEmailDraft.trim().toLowerCase() });
                              logSecurityEvent('OWNER_UPDATED', `Updated owner email lock`);
                              showToast('Owner Email Lock Saved');
                            }}
                            className="px-3 py-1.5 rounded-xl pulse-btn-active text-[10px] font-mono uppercase cursor-pointer"
                          >
                            Bind
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="text-[10px] font-mono text-white/50">
                          Google Cloud OAuth Client ID (Origin-Locked to borys-08.github.io)
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={clientIdDraft}
                            onChange={(e) => setClientIdDraft(e.target.value)}
                            placeholder="xxxx.apps.googleusercontent.com"
                            className="flex-1 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-[11px] font-mono text-white placeholder:text-white/30"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const clean = clientIdDraft.trim();
                              setPrefs((p) => ({ ...p, googleClientId: clean }));
                              showToast('Saved OAuth Client ID');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-white/[0.06] text-[10px] font-mono uppercase cursor-pointer"
                          >
                            Save
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div>
                          <div className="text-xs text-white">Strict Private Folder Only</div>
                          <div className="text-[10px] font-mono text-white/45">
                            Only read "{prefs.driveFolderName || 'PULSEAUDIO_LIBRARY'}"
                          </div>
                        </div>
                        <HardwareToggle
                          checked={prefs.driveStrictFolder}
                          onChange={(v) => setPrefs((p) => ({ ...p, driveStrictFolder: v }))}
                          accent={activeAccent}
                        />
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs text-white">Show Access Gate on Launch</div>
                          <div className="text-[10px] font-mono text-white/45">
                            Open directly to Sign In / Vault screen
                          </div>
                        </div>
                        <HardwareToggle
                          checked={prefs.requireAuthGate}
                          onChange={(v) => setPrefs((p) => ({ ...p, requireAuthGate: v }))}
                          accent={activeAccent}
                        />
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          disabled={driveAuthBusy}
                          onClick={() => handleGoogleDriveSignIn(clientIdDraft.trim() || prefs.googleClientId)}
                          className="px-3.5 py-2 rounded-xl bg-white text-zinc-950 font-semibold text-[11px] flex items-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          <GoogleColorMark size={14} />
                          {cloudSession ? 'Switch / Re-Verify Google' : 'Sign in with Google'}
                        </button>
                        <button
                          type="button"
                          onClick={handlePanicRevokeAndLock}
                          className="px-3.5 py-2 rounded-xl bg-red-500/20 border border-red-400/40 text-[11px] font-mono text-red-200 flex items-center gap-1.5 cursor-pointer"
                        >
                          <LogoutMark className="w-3.5 h-3.5" /> Revoke Token & Lock
                        </button>
                      </div>
                    </div>

                    <div className="pulse-card rounded-2xl p-3.5 space-y-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-semibold flex items-center gap-2">
                          {hasVaultSecurity ? (
                            <Lock className="w-3.5 h-3.5" style={{ color: activeAccent }} />
                          ) : (
                            <Unlock className="w-3.5 h-3.5 text-white/50" />
                          )}
                          Hardware Biometric & SHA-256 Vault Lock
                        </div>
                        {hasVaultSecurity && (
                          <button
                            type="button"
                            onClick={() => {
                              setShowSettings(false);
                              setLocked(true);
                            }}
                            className="px-2.5 py-1 rounded-lg pulse-btn-active text-[10px] font-mono uppercase cursor-pointer"
                          >
                            Lock Now
                          </button>
                        )}
                      </div>

                      {/* WebAuthn Fingerprint Row */}
                      <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FingerprintMark accent={prefs.biometricCredId ? activeAccent : '#71717a'} size={22} />
                          <div className="min-w-0">
                            <div className="text-xs text-white">Device Fingerprint / Passkey</div>
                            <div className="text-[10px] font-mono text-white/45 truncate">
                              {prefs.biometricCredId
                                ? 'Enrolled · Verified via Hardware Sensor'
                                : bioSupported
                                ? 'Sensor Ready · Tap Enroll'
                                : 'Requires HTTPS on Android / Desktop'}
                            </div>
                          </div>
                        </div>
                        {prefs.biometricCredId ? (
                          <button
                            type="button"
                            onClick={() => {
                              updateSecurityPrefs({ biometricCredId: '' });
                              showToast('Fingerprint lock removed');
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-red-500/20 text-[10px] font-mono text-red-200 shrink-0 cursor-pointer"
                          >
                            Remove
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={bioBusy}
                            onClick={handleEnrollBiometric}
                            className="px-3 py-1.5 rounded-lg pulse-btn-active text-[10px] font-mono uppercase shrink-0 cursor-pointer disabled:opacity-50"
                          >
                            {bioBusy ? '...' : 'Enroll'}
                          </button>
                        )}
                      </div>

                      {/* Salted SHA-256 PIN Setup */}
                      <div className="space-y-2">
                        <div className="text-[10px] font-mono text-white/50">
                          {prefs.pinHash
                            ? 'SHA-256 Salted PIN Active (5-try 30s lockout)'
                            : 'Set 4-Digit Cryptographic Backup PIN'}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <input
                            type="password"
                            inputMode="numeric"
                            maxLength={4}
                            value={pinDraft}
                            onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4))}
                            placeholder="4-digit PIN"
                            className="w-32 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-xs font-mono text-white"
                          />
                          <button
                            type="button"
                            onClick={handleSaveSecurePin}
                            className="px-3 py-1.5 rounded-xl pulse-btn-active text-[11px] font-mono cursor-pointer"
                          >
                            {prefs.pinHash ? 'Update PIN' : 'Save PIN'}
                          </button>
                          {prefs.pinHash && (
                            <button
                              type="button"
                              onClick={() => {
                                updateSecurityPrefs({ pinHash: '', pinSalt: '', pinCode: '' });
                                showToast('Vault PIN cleared');
                              }}
                              className="px-3 py-1.5 rounded-xl bg-red-500/20 text-[11px] font-mono text-red-200 cursor-pointer"
                            >
                              Clear PIN
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Auto-Lock Timer */}
                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                        <span className="text-[11px] text-white/75">Auto-Lock After Background</span>
                        <div className="flex gap-1">
                          {[0, 1, 5, 15].map((mins) => (
                            <button
                              key={mins}
                              type="button"
                              onClick={() => setPrefs((p) => ({ ...p, autoLockMinutes: mins }))}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-mono cursor-pointer ${
                                prefs.autoLockMinutes === mins ? 'pulse-btn-active' : 'bg-white/[0.05] text-white/55'
                              }`}
                            >
                              {mins === 0 ? 'Off' : `${mins}m`}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Scorched-Earth Defense */}
                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                        <div>
                          <div className="text-[11px] text-white/85">Scorched-Earth Defense</div>
                          <div className="text-[9px] font-mono text-white/45">
                            Auto-wipe local vault after 10 wrong attempts
                          </div>
                        </div>
                        <HardwareToggle
                          checked={Boolean(prefs.scorchedEarth)}
                          onChange={(v) => setPrefs((p) => ({ ...p, scorchedEarth: v }))}
                          accent={activeAccent}
                        />
                      </div>
                    </div>

                    {/* Live Security Audit Log (Owner Diagnostics Only) */}
                    {showOwnerInfo && (
                      <div className="pulse-card rounded-2xl p-3.5 space-y-2">
                        <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-white/45">
                          Owner · Security Audit Log
                        </div>
                        {securityEvents.length === 0 ? (
                          <div className="text-[11px] font-mono text-white/35">No security events logged yet.</div>
                        ) : (
                          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                            {securityEvents.slice(0, 8).map((ev) => (
                              <div
                                key={ev.id}
                                className="text-[10px] font-mono flex items-center justify-between gap-2 bg-white/[0.02] px-2.5 py-1.5 rounded-lg"
                              >
                                <span className="truncate text-white/75">
                                  <span style={{ color: ev.type.includes('BLOCKED') || ev.type.includes('LOCKOUT') ? '#f87171' : theme.soft }}>
                                    [{ev.type}]
                                  </span>{' '}
                                  {ev.detail}
                                </span>
                                <span className="text-white/35 shrink-0">
                                  {new Date(ev.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* 6. OWNER TELEMETRY & BACKUP */}
                {showSec('telemetry', ['owner', 'telemetry', 'backup', 'export', 'import', 'reset', 'dac', 'ram']) && (
                  <div className="space-y-3">
                    <div className="pulse-card rounded-2xl p-3.5 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-semibold text-white">Owner Pro Diagnostics</div>
                        <div className="text-[10px] font-mono text-white/45">
                          Show DAC rate, BPM/Key on Deck, Audit Log & OriginOS checklist
                        </div>
                      </div>
                      <HardwareToggle
                        checked={showOwnerInfo}
                        onChange={(v) => setPrefs((p) => ({ ...p, ownerDiagnostics: v }))}
                        accent={activeAccent}
                      />
                    </div>

                    {showOwnerInfo && (
                      <div className="pulse-card rounded-2xl p-3.5 grid grid-cols-3 gap-2 text-center font-mono">
                        <div>
                          <div className="text-[10px] text-white/45">DAC RATE</div>
                          <div className="text-sm">{(engineRef.current.sampleRate / 1000).toFixed(1)}kHz</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-white/45">RAM BLOBS</div>
                          <div className="text-sm">{engineRef.current.getActiveBlobCount()} / 2</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-white/45">ANALYZED</div>
                          <div className="text-sm">
                            {tracks.filter((t) => t.analyzed).length} / {tracks.length}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleExportConfig}
                        className="px-4 py-2 rounded-xl pulse-btn-active text-xs font-mono flex items-center gap-2 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" /> Export Rig JSON
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyConfig}
                        className="px-4 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-xs font-mono text-white/80 flex items-center gap-2 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" /> Copy JSON
                      </button>
                      <label className="px-4 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-xs font-mono text-white/80 flex items-center gap-2 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" /> Import JSON
                        <input
                          type="file"
                          accept=".json,application/json"
                          className="hidden"
                          onChange={(e) => handleImportConfig(e.target.files?.[0])}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          if (!factoryConfirm) {
                            setFactoryConfirm(true);
                            setTimeout(() => setFactoryConfirm(false), 3500);
                            return;
                          }
                          Object.values(STORAGE_KEYS).forEach((k) => {
                            try {
                              window.localStorage.removeItem(k);
                            } catch {
                              // Ignore
                            }
                          });
                          setPrefs(DEFAULT_PREFS);
                          setDsp(DEFAULT_DSP);
                          setPinnedFxMap({});
                          setSecurityEvents([]);
                          driveTokenRef.current = null;
                          setCloudSession(null);
                          setFactoryConfirm(false);
                          showToast('Factory Reset complete');
                        }}
                        className="px-4 py-2 rounded-xl bg-red-500/20 border border-red-400/40 text-xs font-mono text-red-200 flex items-center gap-2 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />{' '}
                        {factoryConfirm ? 'Tap Again to Reset' : 'Factory Reset'}
                      </button>
                    </div>
                  </div>
                )}
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}


    </>
  );
}
