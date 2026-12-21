export function loadGoogleGsiScript(): Promise<GoogleOAuth2> {
  return new Promise<GoogleOAuth2>((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('Browser runtime required'));
      return;
    }
    if (window.google?.accounts?.oauth2) {
      resolve(window.google.accounts.oauth2);
      return;
    }
    const existing = document.querySelector('script[data-pulse-gsi="true"]');
    if (existing) {
      existing.addEventListener('load', () => {
        if (window.google?.accounts?.oauth2) resolve(window.google.accounts.oauth2);
        else reject(new Error('Google Sign-In failed to load'));
      });
      existing.addEventListener('error', () => reject(new Error('Google Sign-In blocked or offline')));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset.pulseGsi = 'true';
    script.onload = () => {
      if (window.google?.accounts?.oauth2) resolve(window.google.accounts.oauth2);
      else reject(new Error('Google OAuth client unavailable'));
    };
    script.onerror = () => reject(new Error('Network offline or Google script blocked'));
    document.head.appendChild(script);
  });
}

export async function revokeGoogleAccessToken(token: string | null | undefined): Promise<void> {
  if (!token) return;
  try {
    if (window.google?.accounts?.oauth2?.revoke) {
      window.google.accounts.oauth2.revoke(token, () => {});
    }
    await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(token)}`, {
      method: 'POST',
      headers: { 'Content-type': 'application/x-www-form-urlencoded' },
    });
  } catch {
    // Best-effort revocation even if offline
  }
}

export async function fetchGoogleProfile(token: string): Promise<{ email?: string; name?: string; picture?: string }> {
  const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to verify Google identity');
  return res.json();
}

export async function fetchDriveAudioFiles(
  token: string,
  folderName = 'PULSEAUDIO_LIBRARY',
  strictFolder = true
): Promise<{ folderFound: boolean; files: Array<{ id: string; name?: string; mimeType?: string; size?: string }> }> {
  const headers = { Authorization: `Bearer ${token}` };
  const safeFolder = (folderName || 'PULSEAUDIO_LIBRARY').replace(/'/g, "\\'");

  // 1. Locate dedicated private library folder
  const folderQuery = `name='${safeFolder}' and mimeType='application/vnd.google-apps.folder' and trashed=false`;
  const folderRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(folderQuery)}&fields=files(id,name)&pageSize=5`,
    { headers }
  );
  if (!folderRes.ok) throw new Error(`Drive API error (${folderRes.status})`);
  const folderData = (await folderRes.json()) as { files?: Array<{ id: string; name?: string }> };
  const folderId = folderData?.files?.[0]?.id || null;

  if (!folderId && strictFolder) {
    return { folderFound: false, files: [] };
  }

  // 2. Fetch audio files strictly inside that folder (or Drive audio if strict mode off)
  const audioFilter =
    "(mimeType contains 'audio/' or name contains '.mp3' or name contains '.flac' or name contains '.wav' or name contains '.m4a' or name contains '.ogg')";
  const fileQuery = folderId
    ? `'${folderId}' in parents and trashed=false and ${audioFilter}`
    : `trashed=false and ${audioFilter}`;

  const filesRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
      fileQuery
    )}&fields=files(id,name,mimeType,size,modifiedTime)&orderBy=modifiedTime desc&pageSize=100`,
    { headers }
  );
  if (!filesRes.ok) throw new Error(`Drive file scan failed (${filesRes.status})`);
  const filesData = (await filesRes.json()) as {
    files?: Array<{ id: string; name?: string; mimeType?: string; size?: string }>;
  };
  return { folderFound: Boolean(folderId), files: filesData?.files || [] };
}

export async function fetchDriveMediaBlob(token: string, driveId: string): Promise<Blob> {
  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(driveId)}?alt=media`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 401) throw new Error('Google Drive session expired — sign in again');
  if (!res.ok) throw new Error(`Drive stream failed (${res.status})`);
  return res.blob();
}
