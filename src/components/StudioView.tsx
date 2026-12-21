import { Pin, RotateCcw, Waves, Zap, X } from 'lucide-react';
import type { AppViewContext } from '../types/appView';

export default function StudioView({ app }: { app: AppViewContext }) {
  const { prefs, dsp, setDsp, pinnedFxMap, customPresets, setCustomPresets, presetNameDraft, setPresetNameDraft, showPresetCreator, setShowPresetCreator, currentTime, duration, loopA, setLoopA, loopB, setLoopB, loopEnabled, setLoopEnabled, limiterGr, activePage, studioTab, setStudioTab, triggerHaptic, showToast, currentTrack, theme, activeAccent, smartMatch, handleSeek, applyVibeMode, handleSaveCustomPreset, togglePinFxToTrack, EQ_BANDS, EQ_PRESETS, STUDIO_FX_PRESETS, DEFAULT_DSP, clamp, formatTime, HardwareToggle, TactileSlider, VerticalFader, EqResponseCurve } = app;
  return (
    <>
        {activePage === 'studio' && (
          <div className="space-y-4">
            {smartMatch && (
              <div
                className="rounded-2xl p-3.5 border flex items-center justify-between gap-3"
                style={{
                  background: `linear-gradient(120deg, rgba(${theme.rgb}, 0.16) 0%, rgba(255,255,255,0.02) 75%)`,
                  borderColor: `rgba(${theme.rgb}, 0.35)`,
                }}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 shrink-0" style={{ color: activeAccent }} />
                    <span className="text-[9px] font-mono uppercase tracking-[0.18em]" style={{ color: theme.soft }}>
                      Smart Mastering Match · {smartMatch.label}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-white/55 truncate mt-0.5">{smartMatch.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => applyVibeMode(smartMatch.vibe)}
                  className="px-3 py-1.5 rounded-xl pulse-btn-active text-[10px] font-mono uppercase tracking-[0.12em] shrink-0 cursor-pointer"
                >
                  Apply Match
                </button>
              </div>
            )}

            <div className="pulse-card rounded-2xl p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { key: 'subExciter', label: 'Sub Bass' },
                    { key: 'reverbEnabled', label: 'Hall Reverb' },
                    { key: 'echoEnabled', label: 'Echo' },
                    { key: 'slowedReverb', label: 'Slowed Tape' },
                    { key: 'lofiEnabled', label: 'Lo-Fi' },
                    { key: 'chorusEnabled', label: 'Chorus' },
                    { key: 'spatial8d', label: '8D Orbit' },
                    { key: 'vocalStripper', label: 'Karaoke' },
                  ].map((chip) => {
                    const on = Boolean(dsp[chip.key]);
                    return (
                      <button
                        key={chip.key}
                        type="button"
                        onClick={() => {
                          triggerHaptic(10);
                          setDsp((d) => ({ ...d, [chip.key]: !d[chip.key] }));
                        }}
                        className={`px-2.5 py-1 rounded-xl text-[10px] font-mono uppercase tracking-[0.08em] flex items-center gap-1.5 transition cursor-pointer ${
                          on ? 'pulse-btn-active font-semibold' : 'bg-white/[0.03] border border-white/10 text-white/55'
                        }`}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: on ? activeAccent : '#52525b' }}
                        />
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(10);
                      setDsp({ ...DEFAULT_DSP });
                      showToast('All Studio FX Reset to Flat Reference');
                    }}
                    className="px-2.5 py-1 rounded-xl bg-white/[0.04] border border-white/10 text-[10px] font-mono uppercase tracking-[0.1em] text-white/60 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset FX
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePinFxToTrack()}
                    className={`px-2.5 py-1 rounded-xl text-[10px] font-mono uppercase tracking-[0.1em] flex items-center gap-1.5 cursor-pointer ${
                      currentTrack && pinnedFxMap[currentTrack.id]
                        ? 'pulse-btn-active'
                        : 'bg-white/[0.04] border border-white/10 text-white/65'
                    }`}
                  >
                    <Pin className="w-3 h-3" />
                    {currentTrack && pinnedFxMap[currentTrack.id] ? 'Saved to Song' : 'Save FX to Song'}
                  </button>
                </div>
              </div>

              {/* Predefined Studio Effect & Custom Presets Strip */}
              <div className="space-y-1.5 pt-1 border-t border-white/[0.06]">
                <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-[0.16em] text-white/40">
                  <span>Quick Effect Presets & Custom</span>
                  <button
                    type="button"
                    onClick={() => setShowPresetCreator((v) => !v)}
                    className="text-white/65 hover:text-white cursor-pointer"
                  >
                    + Save Current
                  </button>
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  {STUDIO_FX_PRESETS.map((fxp) => (
                    <button
                      key={fxp.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic(10);
                        setDsp((d) => ({ ...DEFAULT_DSP, eq: d.eq, ...fxp.patch, vibe: fxp.id }));
                        showToast(`Applied · ${fxp.label}`);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-mono shrink-0 transition cursor-pointer ${
                        dsp.vibe === fxp.id ? 'pulse-btn-active' : 'bg-white/[0.04] border border-white/10 text-white/65'
                      }`}
                    >
                      {fxp.label}
                    </button>
                  ))}
                  {customPresets.map((cp) => (
                    <div key={cp.id} className="inline-flex items-center rounded-lg bg-white/[0.05] border border-white/10 shrink-0 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => applyVibeMode(cp.id)}
                        className={`px-2.5 py-1 text-[10px] font-mono cursor-pointer ${
                          dsp.vibe === cp.id ? 'text-white font-semibold' : 'text-white/75'
                        }`}
                        style={dsp.vibe === cp.id ? { color: theme.soft } : undefined}
                      >
                        ★ {cp.label}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCustomPresets((prev) => prev.filter((x) => x.id !== cp.id));
                          showToast(`Deleted preset "${cp.label}"`);
                        }}
                        className="px-1.5 py-1 text-white/40 hover:text-red-300 cursor-pointer"
                        aria-label={`Delete ${cp.label}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
                {showPresetCreator && (
                  <div className="flex gap-1.5 pt-1">
                    <input
                      type="text"
                      value={presetNameDraft}
                      onChange={(e) => setPresetNameDraft(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveCustomPreset()}
                      placeholder="Custom preset name (e.g. Late Drive)..."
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

              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-black/50 border border-white/10">
                {[
                  { id: 'eq', label: 'EQ & Bass' },
                  { id: 'fx', label: 'Reverb & Echo' },
                  { id: 'ambience', label: 'Weather & Loop' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic(8);
                      setStudioTab(t.id);
                    }}
                    className={`py-2 rounded-lg text-[10px] sm:text-xs font-mono uppercase tracking-[0.1em] transition cursor-pointer ${
                      studioTab === t.id ? 'pulse-btn-active font-semibold' : 'text-white/50 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {studioTab === 'eq' && (
              <div className="space-y-4">
                <div className="pulse-card rounded-2xl p-4 space-y-4">
                  <EqResponseCurve eq={dsp.eq} accent={activeAccent} />

                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(EQ_PRESETS).map(([k, p]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => {
                          triggerHaptic(8);
                          setDsp((d) => ({ ...d, eq: [...p.values] }));
                          showToast(`EQ · ${p.label}`);
                        }}
                        className="px-3 py-1 rounded-lg bg-white/[0.05] border border-white/10 text-[10px] font-mono text-white/75 hover:text-white cursor-pointer"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-5 gap-1 pt-2">
                    {EQ_BANDS.map((b, idx) => (
                      <VerticalFader
                        key={b.freq}
                        label={b.label}
                        value={dsp.eq[idx] || 0}
                        accent={activeAccent}
                        onChange={(val) => {
                          if (val === 0) triggerHaptic(8);
                          setDsp((d) => {
                            const next = [...d.eq];
                            next[idx] = val;
                            return { ...d, eq: next };
                          });
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="pulse-card rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs font-semibold">55Hz Sub-Bass Exciter</div>
                        <div className="text-[10px] font-mono text-white/45">Harmonic soft-clip saturation</div>
                      </div>
                      <HardwareToggle
                        checked={dsp.subExciter}
                        onChange={(v) => setDsp((d) => ({ ...d, subExciter: v }))}
                        accent={activeAccent}
                      />
                    </div>
                    <TactileSlider
                      label="Exciter Drive"
                      value={dsp.subDrive}
                      min={0.1}
                      max={0.9}
                      step={0.02}
                      accent={activeAccent}
                      displayValue={`${Math.round(dsp.subDrive * 100)}%`}
                      onChange={(v) => setDsp((d) => ({ ...d, subDrive: v }))}
                    />
                  </div>

                  <div className="pulse-card rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs font-semibold">Brickwall Peak Limiter</div>
                        <div className="text-[10px] font-mono text-white/45">
                          Ceiling {prefs.limiterCeiling.toFixed(1)} dB
                        </div>
                      </div>
                      <span className="text-xs font-mono" style={{ color: activeAccent }}>
                        GR -{limiterGr.toFixed(1)} dB
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full transition-all duration-100 rounded-full"
                        style={{
                          width: `${clamp((limiterGr / 12) * 100, 2, 100)}%`,
                          backgroundColor: activeAccent,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {studioTab === 'fx' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="pulse-card rounded-2xl p-4 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold">Warm Hall Reverb</div>
                      <div className="text-[10px] font-mono text-white/45">Lush stereo concert hall space</div>
                    </div>
                    <HardwareToggle
                      checked={Boolean(dsp.reverbEnabled || dsp.slowedReverb)}
                      onChange={(v) => setDsp((d) => ({ ...d, reverbEnabled: v, slowedReverb: v ? d.slowedReverb : false }))}
                      accent={activeAccent}
                    />
                  </div>
                  <TactileSlider
                    label="Reverb Wet Mix"
                    value={dsp.reverbWet}
                    min={0}
                    max={0.85}
                    step={0.02}
                    accent={activeAccent}
                    displayValue={`${Math.round(dsp.reverbWet * 100)}%`}
                    onChange={(v) => setDsp((d) => ({ ...d, reverbWet: v }))}
                  />
                  <div className="flex items-center justify-between pt-2 border-t border-white/10">
                    <div>
                      <div className="text-xs font-semibold">Slowed Tape Speed</div>
                      <div className="text-[10px] font-mono text-white/45">Analog pitch-drop slowdown</div>
                    </div>
                    <HardwareToggle
                      checked={dsp.slowedReverb}
                      onChange={(v) => setDsp((d) => ({ ...d, slowedReverb: v }))}
                      accent={activeAccent}
                    />
                  </div>
                  <TactileSlider
                    label="Tape Speed"
                    value={dsp.tapeSpeed}
                    min={0.72}
                    max={1.15}
                    step={0.01}
                    accent={activeAccent}
                    displayValue={`${dsp.tapeSpeed.toFixed(2)}x`}
                    onChange={(v) => setDsp((d) => ({ ...d, tapeSpeed: v }))}
                  />
                </div>

                <div className="pulse-card rounded-2xl p-4 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold">Studio Echo / Delay</div>
                      <div className="text-[10px] font-mono text-white/45">Warm filtered stereo feedback echo</div>
                    </div>
                    <HardwareToggle
                      checked={Boolean(dsp.echoEnabled)}
                      onChange={(v) => setDsp((d) => ({ ...d, echoEnabled: v }))}
                      accent={activeAccent}
                    />
                  </div>
                  <TactileSlider
                    label="Echo Delay Time"
                    value={dsp.echoTime ?? 0.32}
                    min={0.1}
                    max={0.8}
                    step={0.02}
                    accent={activeAccent}
                    displayValue={`${Math.round((dsp.echoTime ?? 0.32) * 1000)} ms`}
                    onChange={(v) => setDsp((d) => ({ ...d, echoTime: v }))}
                  />
                  <TactileSlider
                    label="Echo Repeats (Feedback)"
                    value={dsp.echoFeedback ?? 0.38}
                    min={0.05}
                    max={0.72}
                    step={0.02}
                    accent={activeAccent}
                    displayValue={`${Math.round((dsp.echoFeedback ?? 0.38) * 100)}%`}
                    onChange={(v) => setDsp((d) => ({ ...d, echoFeedback: v }))}
                  />
                  <TactileSlider
                    label="Echo Mix"
                    value={dsp.echoWet ?? 0.36}
                    min={0}
                    max={0.75}
                    step={0.02}
                    accent={activeAccent}
                    displayValue={`${Math.round((dsp.echoWet ?? 0.36) * 100)}%`}
                    onChange={(v) => setDsp((d) => ({ ...d, echoWet: v }))}
                  />
                </div>

                <div className="pulse-card rounded-2xl p-4 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold">8D Spatial Orbit</div>
                      <div className="text-[10px] font-mono text-white/45">360° moving surround pan</div>
                    </div>
                    <HardwareToggle
                      checked={dsp.spatial8d}
                      onChange={(v) => setDsp((d) => ({ ...d, spatial8d: v }))}
                      accent={activeAccent}
                    />
                  </div>
                  <TactileSlider
                    label="Orbit Speed"
                    value={dsp.spatialSpeed}
                    min={0.08}
                    max={0.5}
                    step={0.01}
                    accent={activeAccent}
                    displayValue={`${dsp.spatialSpeed.toFixed(2)} Hz`}
                    onChange={(v) => setDsp((d) => ({ ...d, spatialSpeed: v }))}
                  />
                </div>

                <div className="pulse-card rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold">Lo-Fi Radio Warmth</div>
                      <div className="text-[10px] font-mono text-white/45">Soft vintage mellow cutoff</div>
                    </div>
                    <HardwareToggle
                      checked={Boolean(dsp.lofiEnabled)}
                      onChange={(v) => setDsp((d) => ({ ...d, lofiEnabled: v }))}
                      accent={activeAccent}
                    />
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/10">
                    <div>
                      <div className="text-xs font-semibold">Stereo Chorus Widener</div>
                      <div className="text-[10px] font-mono text-white/45">Lush doubled stereo depth</div>
                    </div>
                    <HardwareToggle
                      checked={Boolean(dsp.chorusEnabled)}
                      onChange={(v) => setDsp((d) => ({ ...d, chorusEnabled: v }))}
                      accent={activeAccent}
                    />
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/10">
                    <div>
                      <div className="text-xs font-semibold">Vocal Stripper (Karaoke)</div>
                      <div className="text-[10px] font-mono text-white/45">Reduces centered vocals</div>
                    </div>
                    <HardwareToggle
                      checked={dsp.vocalStripper}
                      onChange={(v) => setDsp((d) => ({ ...d, vocalStripper: v }))}
                      accent={activeAccent}
                    />
                  </div>
                </div>
              </div>
            )}

            {studioTab === 'ambience' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="pulse-card rounded-2xl p-4 space-y-3">
                  <div className="text-xs font-semibold flex items-center gap-2">
                    <Waves className="w-3.5 h-3.5" style={{ color: activeAccent }} />
                    Weather & Atmosphere Soundscapes
                  </div>
                  <TactileSlider
                    label="Midnight Rain"
                    value={dsp.rainGain}
                    min={0}
                    max={1}
                    step={0.02}
                    accent={activeAccent}
                    displayValue={`${Math.round(dsp.rainGain * 100)}%`}
                    onChange={(v) => setDsp((d) => ({ ...d, rainGain: v }))}
                  />
                  <TactileSlider
                    label="Rolling Thunderstorm"
                    value={dsp.thunderGain || 0}
                    min={0}
                    max={1}
                    step={0.02}
                    accent={activeAccent}
                    displayValue={`${Math.round((dsp.thunderGain || 0) * 100)}%`}
                    onChange={(v) => setDsp((d) => ({ ...d, thunderGain: v }))}
                  />
                  <TactileSlider
                    label="Ocean Waves"
                    value={dsp.oceanGain || 0}
                    min={0}
                    max={1}
                    step={0.02}
                    accent={activeAccent}
                    displayValue={`${Math.round((dsp.oceanGain || 0) * 100)}%`}
                    onChange={(v) => setDsp((d) => ({ ...d, oceanGain: v }))}
                  />
                  <TactileSlider
                    label="Night Wind Breeze"
                    value={dsp.windGain || 0}
                    min={0}
                    max={1}
                    step={0.02}
                    accent={activeAccent}
                    displayValue={`${Math.round((dsp.windGain || 0) * 100)}%`}
                    onChange={(v) => setDsp((d) => ({ ...d, windGain: v }))}
                  />
                  <TactileSlider
                    label="Vinyl Crackle"
                    value={dsp.vinylGain}
                    min={0}
                    max={1}
                    step={0.02}
                    accent={activeAccent}
                    displayValue={`${Math.round(dsp.vinylGain * 100)}%`}
                    onChange={(v) => setDsp((d) => ({ ...d, vinylGain: v }))}
                  />
                  <TactileSlider
                    label="Deep Brown Noise"
                    value={dsp.brownGain}
                    min={0}
                    max={1}
                    step={0.02}
                    accent={activeAccent}
                    displayValue={`${Math.round(dsp.brownGain * 100)}%`}
                    onChange={(v) => setDsp((d) => ({ ...d, brownGain: v }))}
                  />
                  <TactileSlider
                    label="40Hz Gamma Focus"
                    value={dsp.gammaGain}
                    min={0}
                    max={1}
                    step={0.02}
                    accent={activeAccent}
                    displayValue={`${Math.round(dsp.gammaGain * 100)}%`}
                    onChange={(v) => setDsp((d) => ({ ...d, gammaGain: v }))}
                  />
                </div>

                <div className="pulse-card rounded-2xl p-4 space-y-4">
                  <div className="text-xs font-semibold">A-B Looper & Auto "Best Part" Pins</div>
                  <div className="grid grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setLoopA(currentTime);
                        showToast(`Loop A · ${formatTime(currentTime)}`);
                      }}
                      className="py-2 rounded-xl bg-white/[0.05] border border-white/10 text-[11px] font-mono cursor-pointer"
                    >
                      A: {loopA !== null ? formatTime(loopA) : '--'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoopB(currentTime);
                        if (loopA !== null && currentTime > loopA) setLoopEnabled(true);
                        showToast(`Loop B · ${formatTime(currentTime)}`);
                      }}
                      className="py-2 rounded-xl bg-white/[0.05] border border-white/10 text-[11px] font-mono cursor-pointer"
                    >
                      B: {loopB !== null ? formatTime(loopB) : '--'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setLoopEnabled((v) => !v)}
                      className={`py-2 rounded-xl text-[11px] font-mono cursor-pointer ${
                        loopEnabled ? 'pulse-btn-active' : 'bg-white/[0.05] border border-white/10 text-white/60'
                      }`}
                    >
                      {loopEnabled ? 'Loop ON' : 'Loop OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoopA(null);
                        setLoopB(null);
                        setLoopEnabled(false);
                      }}
                      className="py-2 rounded-xl bg-white/[0.05] border border-white/10 text-[11px] font-mono text-white/60 cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-white/45">
                      Detected Auto Pins (1-Tap Loop)
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(currentTrack?.autoPins || []).map((pin, idx) => (
                        <button
                          key={`${pin.label}-${idx}`}
                          type="button"
                          onClick={() => {
                            const end = Math.min(duration, pin.time + 8);
                            setLoopA(pin.time);
                            setLoopB(end);
                            setLoopEnabled(true);
                            handleSeek(pin.time);
                            showToast(`Looping ${pin.label} (${formatTime(pin.time)})`);
                          }}
                          className="px-3 py-1.5 rounded-xl pulse-card text-[11px] font-mono hover:border-white/30 cursor-pointer"
                        >
                          {pin.label} · {formatTime(pin.time)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

    </>
  );
}
