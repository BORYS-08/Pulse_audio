import { useState } from 'react';
import { Lock } from 'lucide-react';
import type { AppViewContext } from '../types/appView';

export default function AuthGate({ app }: { app: AppViewContext }) {
  const { setTracks, prefs, setLocked, authTab, setAuthTab, firebaseUser, isFirebaseConfigured, firebaseAuthBusy, handleFirebaseEmailSignIn, handleFirebaseGoogleSignIn, handleFirebasePasswordReset, handleFirebaseSignOut, handleContinueOffline, stealthTapCount, setStealthTapCount, ownerPortalUnlocked, setOwnerPortalUnlocked, passphraseEntry, setPassphraseEntry, showPassphraseLogin, setShowPassphraseLogin, ownerCallsignDraft, setOwnerCallsignDraft, passphraseDraft, setPassphraseDraft, generatedRecoveryKey, setGeneratedRecoveryKey, tamperDetected, setTamperDetected, setCloudSession, clientIdDraft, setClientIdDraft, ownerEmailDraft, setOwnerEmailDraft, pinEntry, setPinEntry, pinDraft, setPinDraft, bioBusy, failedPinCount, setFailedPinCount, setLockoutUntil, lockoutSec, toast, setVaultBytes, driveTokenRef, stealthTapTimerRef, triggerHaptic, showToast, theme, activeAccent, isOwnerBound, handleBiometricUnlock, logSecurityEvent, handleCompleteOwnerSetup, vaultClearAll, verifyFortressSecret, PulseLogoMark, FingerprintMark, GoogleColorMark, CloudMark, KeyMark, AlertMark } = app;
  const [emailDraft, setEmailDraft] = useState('');
  const [passwordDraft, setPasswordDraft] = useState('');
  const [isSignUpMode, setIsSignUpMode] = useState(false);
    const triggerFailedAttempt = async (reason = 'Invalid credentials') => {
      const nextFails = failedPinCount + 1;
      setFailedPinCount(nextFails);

      if (nextFails >= 10 && prefs.scorchedEarth) {
        driveTokenRef.current = null;
        setCloudSession(null);
        await vaultClearAll();
        setVaultBytes(0);
        setTracks((prev) => prev.filter((t) => t.source === 'demo'));
        setLockoutUntil(Date.now() + 15 * 60 * 1000);
        logSecurityEvent('SCORCHED_EARTH', '10 failed attempts · Local vault wiped & locked 15m');
        showToast('10 failed attempts · Vault Wiped & Locked 15m');
        return;
      }

      if (nextFails >= 8) {
        setLockoutUntil(Date.now() + 300 * 1000);
        logSecurityEvent('FORTRESS_LOCKOUT', `${nextFails} failed attempts — 5 min cooldown`);
        showToast('Fortress Lockout · Retry in 5 minutes');
      } else if (nextFails >= 5) {
        setLockoutUntil(Date.now() + 60 * 1000);
        logSecurityEvent('FORTRESS_LOCKOUT', `${nextFails} failed attempts — 60s cooldown`);
        showToast('5 failed attempts · Locked for 60s');
      } else if (nextFails >= 3) {
        setLockoutUntil(Date.now() + 15 * 1000);
        logSecurityEvent('FORTRESS_LOCKOUT', `${nextFails} failed attempts — 15s cooldown`);
        showToast('3 failed attempts · Cooldown 15s');
      } else {
        showToast(`${reason} (${3 - nextFails} tries before cooldown)`);
      }
    };

    const pressDigit = async (d: string) => {
      if (lockoutSec > 0 || !prefs.pinHash) return;
      triggerHaptic(10);
      const next = (pinEntry + d).slice(0, 4);
      setPinEntry(next);
      if (next.length === 4) {
        const ok = await verifyFortressSecret(next, prefs.pinSalt || '', prefs.pinHash);
        if (ok) {
          setLocked(false);
          setPinEntry('');
          setFailedPinCount(0);
          setLockoutUntil(0);
          setTamperDetected(false);
          logSecurityEvent('PIN_UNLOCK', 'Unlocked via PBKDF2-150K PIN');
          showToast('Sovereign Vault Unlocked');
        } else {
          setTimeout(() => setPinEntry(''), 260);
          await triggerFailedAttempt('Incorrect PIN');
        }
      }
    };

    const handlePassphraseUnlock = async (forOwnerPortal = false) => {
      if (lockoutSec > 0) return;
      const attempt = passphraseEntry.trim();
      if (!attempt) return;
      const okPass = await verifyFortressSecret(attempt, prefs.passphraseSalt || '', prefs.passphraseHash);
      const okRec = await verifyFortressSecret(attempt.toUpperCase(), prefs.recoveryKeySalt || '', prefs.recoveryKeyHash);
      if (okPass || okRec) {
        triggerHaptic([12, 24, 12]);
        setPassphraseEntry('');
        setFailedPinCount(0);
        setLockoutUntil(0);
        setTamperDetected(false);
        if (forOwnerPortal) {
          setOwnerPortalUnlocked(true);
          logSecurityEvent('OWNER_PORTAL', okRec ? 'Entered via Master Recovery Key' : 'Entered via Sovereign Passphrase');
          showToast('Sovereign Owner Portal Verified');
        } else {
          setLocked(false);
          logSecurityEvent('PASSPHRASE_UNLOCK', okRec ? 'Unlocked via Master Recovery Key' : 'Unlocked via Sovereign Passphrase');
          showToast('Sovereign Fortress Unlocked');
        }
      } else {
        setPassphraseEntry('');
        await triggerFailedAttempt('Invalid Passphrase / Master Key');
      }
    };

    const handleStealthEmblemTap = () => {
      triggerHaptic(8);
      if (stealthTapTimerRef.current) clearTimeout(stealthTapTimerRef.current);
      const nextCount = stealthTapCount + 1;
      if (nextCount >= 5) {
        setStealthTapCount(0);
        triggerHaptic([14, 28, 14]);
        if (authTab === 'signup') {
          setAuthTab('signin');
          setOwnerPortalUnlocked(false);
        } else {
          setAuthTab('signup');
          setOwnerPortalUnlocked(!isOwnerBound);
          showToast(isOwnerBound ? 'Stealth Owner Portal · Verify Identity' : 'Stealth Sovereign Setup Unlocked');
        }
      } else {
        setStealthTapCount(nextCount);
        stealthTapTimerRef.current = setTimeout(() => setStealthTapCount(0), 2200);
      }
    };

    const strictLockActive = Boolean(prefs.pinHash || prefs.passphraseHash || prefs.biometricCredId);

    return (
      <div
        className="min-h-[100dvh] w-full text-white flex flex-col items-center justify-center p-4 sm:p-6 select-none relative overflow-x-hidden overflow-y-auto"
        style={{
          '--accent': activeAccent,
          '--accent-soft': theme.soft,
          '--accent-rgb': theme.rgb,
          backgroundColor: '#000000',
          backgroundImage: `radial-gradient(circle at 50% 14%, rgba(${theme.rgb}, 0.22) 0%, rgba(${theme.rgb}, 0.05) 36%, #000000 72%)`,
        } as React.CSSProperties}
      >
        <style>{`
          .pulse-btn-active {
            background: rgba(var(--accent-rgb), 0.18);
            border: 1px solid var(--accent);
            color: var(--accent-soft);
            box-shadow: 0 0 18px rgba(var(--accent-rgb), 0.22);
          }
        `}</style>
        <div
          className="w-full max-w-[390px] rounded-[28px] bg-[#060608]/95 backdrop-blur-2xl border p-6 sm:p-7 space-y-5 shadow-[0_32px_90px_rgba(0,0,0,0.92)] overflow-hidden"
          style={{ borderColor: tamperDetected ? 'rgba(239, 68, 68, 0.5)' : `rgba(${theme.rgb}, 0.28)` }}
        >
          {/* Emblem & Title (Stealth 5-Tap Trigger for Sovereign Owner Portal) */}
          <div className="flex flex-col items-center text-center">
            <button
              type="button"
              onClick={handleStealthEmblemTap}
              className="relative rounded-full p-1 active:scale-95 transition cursor-pointer focus:outline-none"
              aria-label="PULSE AUDIO Sovereign Emblem"
            >
              <PulseLogoMark accent={tamperDetected ? '#ef4444' : activeAccent} size={48} />
              {stealthTapCount >= 2 && (
                <span
                  className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: activeAccent, boxShadow: `0 0 8px ${activeAccent}` }}
                />
              )}
            </button>
            <div className="mt-3 text-sm font-semibold tracking-[0.24em]">
              PULSE <span style={{ color: activeAccent }}>AUDIO</span>
            </div>
            <div className="mt-1 text-[10px] font-mono uppercase tracking-[0.18em] text-white/45">
              {prefs.rigFingerprint
                ? `${prefs.ownerCallsign || 'SOVEREIGN'} · #${prefs.rigFingerprint}`
                : 'Sovereign Private Mastering Rig'}
            </div>
          </div>

          {tamperDetected && (
            <div className="rounded-xl bg-red-500/15 border border-red-400/40 px-3 py-2 text-[10px] font-mono text-red-200 flex items-center gap-2">
              <AlertMark className="w-4 h-4 shrink-0 text-red-300" />
              <span>Integrity seal mismatch detected. Verify Sovereign Passphrase or Recovery Key.</span>
            </div>
          )}

          {/* VIEW 1: CLEAN PRIVATE SIGN IN (ZERO PUBLIC SIGN-UP BUTTON) */}
          {authTab === 'signin' && (
            <div className="space-y-3.5">
              {prefs.ownerEmail && (
                <div className="px-3 py-2 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-2 text-[10px] font-mono">
                  <span className="text-white/50 shrink-0">SOLE OWNER</span>
                  <span className="truncate min-w-0" style={{ color: theme.soft }}>
                    {prefs.ownerEmail}
                  </span>
                </div>
              )}

              {firebaseUser ? (
                <div className="rounded-2xl bg-white/[0.03] border border-white/[0.09] p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono uppercase tracking-[0.16em]" style={{ color: theme.soft }}>
                      Cloud Rig Linked
                    </div>
                    <div className="text-xs text-white/90 truncate mt-0.5">{firebaseUser.email || firebaseUser.uid}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleFirebaseSignOut()}
                    className="px-3 py-1.5 rounded-xl bg-white/[0.06] border border-white/15 text-[10px] font-mono text-white/80 hover:text-white shrink-0 cursor-pointer transition"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {/* Segmented Sign In / Sign Up Switcher */}
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => setIsSignUpMode(false)}
                      className={`py-2 rounded-xl text-[11px] font-mono uppercase tracking-[0.14em] transition cursor-pointer ${
                        !isSignUpMode ? 'pulse-btn-active font-semibold' : 'text-white/50 hover:text-white'
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsSignUpMode(true)}
                      className={`py-2 rounded-xl text-[11px] font-mono uppercase tracking-[0.14em] transition cursor-pointer ${
                        isSignUpMode ? 'pulse-btn-active font-semibold' : 'text-white/50 hover:text-white'
                      }`}
                    >
                      Sign Up
                    </button>
                  </div>

                  {/* Primary 1-Tap Continue with Google */}
                  <button
                    type="button"
                    disabled={firebaseAuthBusy || lockoutSec > 0}
                    onClick={() => {
                      if (!isFirebaseConfigured) {
                        showToast('Cloud auth pending Firebase keys — tap Continue Offline below');
                        return;
                      }
                      void handleFirebaseGoogleSignIn();
                    }}
                    className="w-full py-3 px-4 rounded-2xl bg-white text-zinc-950 font-semibold text-xs flex items-center justify-center gap-2.5 hover:bg-zinc-100 active:scale-[0.98] transition cursor-pointer disabled:opacity-60 shadow-[0_8px_24px_rgba(255,255,255,0.08)]"
                  >
                    <GoogleColorMark size={17} />
                    {firebaseAuthBusy ? 'Connecting...' : 'Continue with Google'}
                  </button>

                  <div className="flex items-center gap-3 text-[9px] font-mono uppercase tracking-[0.2em] text-white/30">
                    <span className="h-px flex-1 bg-white/[0.08]" />
                    <span>or</span>
                    <span className="h-px flex-1 bg-white/[0.08]" />
                  </div>

                  {/* Email & Password Form */}
                  <div className="space-y-2.5">
                    <input
                      type="email"
                      value={emailDraft}
                      onChange={(e) => setEmailDraft(e.target.value)}
                      placeholder="Email address"
                      autoComplete="email"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/[0.1] focus:border-white/30 text-xs text-white placeholder:text-white/30 focus:outline-none transition"
                    />
                    <input
                      type="password"
                      value={passwordDraft}
                      onChange={(e) => setPasswordDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          if (!isFirebaseConfigured) {
                            showToast('Cloud auth pending Firebase keys — tap Continue Offline below');
                            return;
                          }
                          void handleFirebaseEmailSignIn(emailDraft, passwordDraft, isSignUpMode);
                        }
                      }}
                      placeholder="Password"
                      autoComplete={isSignUpMode ? 'new-password' : 'current-password'}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/[0.1] focus:border-white/30 text-xs text-white placeholder:text-white/30 focus:outline-none transition"
                    />
                    <div className="flex items-center justify-end px-0.5">
                      <button
                        type="button"
                        disabled={firebaseAuthBusy}
                        onClick={() => {
                          if (!isFirebaseConfigured) {
                            showToast('Cloud auth pending Firebase keys — tap Continue Offline below');
                            return;
                          }
                          void handleFirebasePasswordReset(emailDraft);
                        }}
                        className="text-[10px] font-mono text-white/45 hover:text-white/85 transition cursor-pointer"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={firebaseAuthBusy || lockoutSec > 0}
                      onClick={() => {
                        if (!isFirebaseConfigured) {
                          showToast('Cloud auth pending Firebase keys — tap Continue Offline below');
                          return;
                        }
                        void handleFirebaseEmailSignIn(emailDraft, passwordDraft, isSignUpMode);
                      }}
                      className="w-full py-2.5 rounded-xl pulse-btn-active text-[11px] font-mono uppercase tracking-[0.16em] font-semibold active:scale-[0.98] transition cursor-pointer disabled:opacity-50"
                    >
                      {firebaseAuthBusy ? 'Authenticating...' : isSignUpMode ? 'Create Account' : 'Sign In'}
                    </button>
                  </div>
                </div>
              )}

              {/* Hardware Fingerprint Unlock */}
              {prefs.biometricCredId && (
                <button
                  type="button"
                  disabled={bioBusy || lockoutSec > 0}
                  onClick={handleBiometricUnlock}
                  className="w-full py-3 px-4 rounded-2xl border flex items-center justify-center gap-2.5 text-xs font-mono uppercase tracking-[0.14em] active:scale-[0.98] transition cursor-pointer disabled:opacity-50"
                  style={{
                    backgroundColor: `rgba(${theme.rgb}, 0.14)`,
                    borderColor: activeAccent,
                    color: theme.soft,
                  }}
                >
                  <FingerprintMark accent={activeAccent} size={22} />
                  {bioBusy ? 'Scanning Sensor...' : 'Unlock with Fingerprint'}
                </button>
              )}

              {/* PBKDF2-150K Backup PIN Keypad */}
              {prefs.pinHash && (
                <div className="pt-2 border-t border-white/10 flex flex-col items-center">
                  <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-white/45">
                    Enter 4-Digit Fortress PIN
                  </div>
                  <div className="flex gap-3 my-3">
                    {[0, 1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="w-3 h-3 rounded-full border transition-all"
                        style={{
                          borderColor: lockoutSec > 0 ? '#ef4444' : activeAccent,
                          backgroundColor: pinEntry.length > i ? activeAccent : 'transparent',
                          boxShadow: pinEntry.length > i ? `0 0 10px ${activeAccent}` : 'none',
                        }}
                      />
                    ))}
                  </div>
                  {lockoutSec > 0 ? (
                    <div className="px-4 py-2.5 rounded-xl bg-red-500/15 border border-red-400/40 text-xs font-mono text-red-200 text-center">
                      Fortress Cooldown · Retry in {lockoutSec}s
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 w-56">
                      {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((k, idx) =>
                        k === '' ? (
                          <div key={idx} />
                        ) : (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => (k === '⌫' ? setPinEntry((p) => p.slice(0, -1)) : pressDigit(k))}
                            className="h-11 rounded-xl bg-white/[0.05] border border-white/10 text-base font-mono active:scale-95 transition cursor-pointer"
                          >
                            {k}
                          </button>
                        )
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Sovereign Secret Passphrase / Recovery Key Unlock */}
              {(prefs.passphraseHash || prefs.recoveryKeyHash) && (
                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowPassphraseLogin((v) => !v)}
                    className="w-full text-center text-[10px] font-mono text-white/50 hover:text-white/80 cursor-pointer"
                  >
                    {showPassphraseLogin ? 'Hide Passphrase Unlock' : 'Unlock with Secret Passphrase / Master Key'}
                  </button>
                  {showPassphraseLogin && (
                    <div className="flex gap-2">
                      <input
                        type="password"
                        value={passphraseEntry}
                        onChange={(e) => setPassphraseEntry(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handlePassphraseUnlock(false)}
                        placeholder="Passphrase or PULSE-XXXX..."
                        className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/15 text-xs font-mono text-white placeholder:text-white/30 focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={lockoutSec > 0}
                        onClick={() => handlePassphraseUnlock(false)}
                        className="px-3.5 py-2 rounded-xl pulse-btn-active text-[10px] font-mono uppercase shrink-0 cursor-pointer disabled:opacity-40"
                      >
                        Verify
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Offline Local Entry (ONLY allowed before Fortress Lock is armed) */}
              {!strictLockActive && (
                <button
                  type="button"
                  onClick={handleContinueOffline}
                  className="w-full py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-[11px] font-mono text-white/65 hover:text-white transition cursor-pointer"
                >
                  Continue Offline (Local Vault Only)
                </button>
              )}
            </div>
          )}

          {/* VIEW 2: STEALTH SOVEREIGN OWNER PORTAL (HIDDEN BEHIND 5-TAP EMBLEM) */}
          {authTab === 'signup' && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-[0.16em]" style={{ color: theme.soft }}>
                  Stealth Sovereign Portal
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('signin');
                    setOwnerPortalUnlocked(false);
                    setGeneratedRecoveryKey('');
                  }}
                  className="text-[10px] font-mono text-white/50 hover:text-white cursor-pointer"
                >
                  ← Back
                </button>
              </div>

              {generatedRecoveryKey ? (
                <div className="rounded-2xl bg-white/[0.04] border p-4 space-y-3 text-center" style={{ borderColor: activeAccent }}>
                  <div className="text-[10px] font-mono uppercase tracking-[0.18em]" style={{ color: theme.soft }}>
                    One-Time Sovereign Master Key
                  </div>
                  <div className="py-2.5 px-3 rounded-xl bg-black border border-white/15 font-mono text-sm tracking-[0.14em] text-white select-all">
                    {generatedRecoveryKey}
                  </div>
                  <p className="text-[11px] text-white/60 leading-relaxed">
                    Write this down offline. It is hashed with 150,000-round PBKDF2 and will NEVER be displayed again.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(generatedRecoveryKey).catch(() => {});
                        showToast('Master Key copied — store offline');
                      }}
                      className="py-2 rounded-xl bg-white/[0.06] text-[10px] font-mono uppercase text-white/80 cursor-pointer"
                    >
                      Copy Key
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setGeneratedRecoveryKey('');
                        setAuthTab('signin');
                        setLocked(false);
                      }}
                      className="py-2 rounded-xl pulse-btn-active text-[10px] font-mono uppercase font-semibold cursor-pointer"
                    >
                      Enter Rig
                    </button>
                  </div>
                </div>
              ) : isOwnerBound && !ownerPortalUnlocked ? (
                <div className="rounded-2xl bg-red-500/10 border border-red-400/30 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.12em] text-red-200">
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>Sole Owner Verification Required</span>
                  </div>
                  <p className="text-[11px] text-white/65 leading-relaxed">
                    This rig is sealed to <strong>{prefs.ownerCallsign || prefs.ownerEmail || 'Sole Owner'}</strong>. Enter
                    your Secret Master Passphrase or Sovereign Recovery Key to re-bind.
                  </p>
                  <input
                    type="password"
                    value={passphraseEntry}
                    onChange={(e) => setPassphraseEntry(e.target.value)}
                    placeholder="Secret Passphrase or PULSE-XXXX..."
                    className="w-full px-3 py-2.5 rounded-xl bg-black/70 border border-white/15 text-xs font-mono text-white placeholder:text-white/30 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={lockoutSec > 0}
                    onClick={() => handlePassphraseUnlock(true)}
                    className="w-full py-2.5 rounded-xl pulse-btn-active text-[11px] font-mono uppercase tracking-[0.14em] cursor-pointer disabled:opacity-40"
                  >
                    {lockoutSec > 0 ? `Cooldown ${lockoutSec}s` : 'Verify Sole Ownership'}
                  </button>
                </div>
              ) : (
                <>
                  <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3 text-[11px] text-white/70 leading-relaxed">
                    <span className="font-mono uppercase text-[10px] block mb-1" style={{ color: theme.soft }}>
                      Nokia-Grade Sovereign Binding
                    </span>
                    Seals this rig with 150,000-round PBKDF2 cryptography, a tamper-evident integrity seal, your unique
                    callsign, and a one-time Master Recovery Key.
                  </div>

                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={ownerCallsignDraft}
                      onChange={(e) => setOwnerCallsignDraft(e.target.value)}
                      placeholder="Unique Sovereign Callsign (e.g. BORYS // 01)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-mono text-white placeholder:text-white/35 focus:outline-none"
                    />
                    <input
                      type="email"
                      value={ownerEmailDraft}
                      onChange={(e) => setOwnerEmailDraft(e.target.value)}
                      placeholder="Sole Owner Google Email (strict allowlist)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder:text-white/35 focus:outline-none"
                    />
                    <input
                      type="password"
                      value={passphraseDraft}
                      onChange={(e) => setPassphraseDraft(e.target.value)}
                      placeholder="Secret Master Passphrase (min 6 chars, PBKDF2)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-mono text-white placeholder:text-white/35 focus:outline-none"
                    />
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={pinDraft}
                      onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="4-Digit Quick Hardware PIN (PBKDF2)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-mono text-white placeholder:text-white/35 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={clientIdDraft}
                      onChange={(e) => setClientIdDraft(e.target.value)}
                      placeholder="Google OAuth Client ID (optional now)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-[11px] font-mono text-white placeholder:text-white/35 focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleCompleteOwnerSetup}
                    className="w-full py-3 rounded-2xl pulse-btn-active text-xs font-mono uppercase tracking-[0.14em] font-semibold cursor-pointer"
                  >
                    Seal Sovereign Fortress
                  </button>
                </>
              )}
            </div>
          )}

          {/* Active Breach-Prevention Architecture Strip */}
          <div className="pt-3 border-t border-white/10 grid grid-cols-2 gap-1.5 text-[9px] font-mono text-white/55">
            <div className="px-2.5 py-1.5 rounded-lg bg-white/[0.03] flex items-center gap-1.5 truncate">
              <KeyMark className="w-3 h-3 shrink-0" style={{ color: activeAccent }} />
              <span className="truncate">PBKDF2 · 150K Rounds</span>
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-white/[0.03] flex items-center gap-1.5 truncate">
              <CloudMark className="w-3 h-3 shrink-0" style={{ color: activeAccent }} />
              <span className="truncate">Tamper-Sealed · RAM OAuth</span>
            </div>
          </div>
        </div>

        {toast && (
          <div
            className="fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-zinc-900/95 border text-[11px] font-mono text-white shadow-xl"
            style={{ borderColor: `rgba(${theme.rgb}, 0.45)` }}
          >
            {toast}
          </div>
        )}
      </div>
    );
}
