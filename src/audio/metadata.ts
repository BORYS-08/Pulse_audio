export interface ParsedID3 {
  title: string;
  artist: string;
  album: string;
  coverBlob: Blob | null;
}

export async function parseID3v2(file: Blob): Promise<ParsedID3> {
  const result: ParsedID3 = { title: '', artist: '', album: '', coverBlob: null };
  try {
    const slice = await file.slice(0, 512 * 1024).arrayBuffer();
    const bytes = new Uint8Array(slice);
    if (bytes.length < 10 || bytes[0] !== 0x49 || bytes[1] !== 0x44 || bytes[2] !== 0x33) {
      return result;
    }
    const ver = bytes[3];
    const tagSize =
      ((bytes[6] & 0x7f) << 21) |
      ((bytes[7] & 0x7f) << 14) |
      ((bytes[8] & 0x7f) << 7) |
      (bytes[9] & 0x7f);
    const limit = Math.min(bytes.length, 10 + tagSize);
    let pos = 10;

    const decodeText = (arr: Uint8Array, enc: number): string => {
      try {
        if (enc === 1 || enc === 2) {
          return new TextDecoder(enc === 1 ? 'utf-16' : 'utf-16be').decode(arr).replace(/\0/g, '').trim();
        }
        return new TextDecoder('utf-8').decode(arr).replace(/\0/g, '').trim();
      } catch {
        return '';
      }
    };

    while (pos + 10 < limit) {
      const id = String.fromCharCode(bytes[pos], bytes[pos + 1], bytes[pos + 2], bytes[pos + 3]);
      if (!/^[A-Z0-9]{4}$/.test(id)) break;
      const size =
        ver === 4
          ? ((bytes[pos + 4] & 0x7f) << 21) |
            ((bytes[pos + 5] & 0x7f) << 14) |
            ((bytes[pos + 6] & 0x7f) << 7) |
            (bytes[pos + 7] & 0x7f)
          : (bytes[pos + 4] << 24) | (bytes[pos + 5] << 16) | (bytes[pos + 6] << 8) | bytes[pos + 7];
      pos += 10;
      if (size <= 0 || pos + size > limit) break;

      const frame = bytes.subarray(pos, pos + size);
      if (id === 'TIT2') result.title = decodeText(frame.subarray(1), frame[0]);
      else if (id === 'TPE1') result.artist = decodeText(frame.subarray(1), frame[0]);
      else if (id === 'TALB') result.album = decodeText(frame.subarray(1), frame[0]);
      else if (id === 'APIC' && !result.coverBlob) {
        const enc = frame[0];
        let p = 1;
        while (p < frame.length && frame[p] !== 0) p++;
        const mime = new TextDecoder('latin1').decode(frame.subarray(1, p)) || 'image/jpeg';
        p += 2;
        if (enc === 1 || enc === 2) {
          while (p + 1 < frame.length && !(frame[p] === 0 && frame[p + 1] === 0)) p += 2;
          p += 2;
        } else {
          while (p < frame.length && frame[p] !== 0) p++;
          p += 1;
        }
        if (p < frame.length) {
          result.coverBlob = new Blob([frame.subarray(p)], { type: mime });
        }
      }
      pos += size;
    }
  } catch {
    // Ignore malformed tags
  }
  return result;
}

export async function fetchLrclibLyrics(title: string, artist: string): Promise<Array<{ time: number; text: string }>> {
  try {
    const q = encodeURIComponent(`${title} ${artist}`.trim());
    const resp = await fetch(`https://lrclib.net/api/search?q=${q}`);
    if (!resp.ok) return [];
    const data = (await resp.json()) as Array<{ syncedLyrics?: string }>;
    const match = (data || []).find((item) => item.syncedLyrics);
    if (!match?.syncedLyrics) return [];
    const lines: Array<{ time: number; text: string }> = [];
    match.syncedLyrics.split('\n').forEach((row) => {
      const m = row.match(/\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)/);
      if (m && m[3].trim()) {
        lines.push({
          time: parseInt(m[1], 10) * 60 + parseFloat(m[2]),
          text: m[3].trim(),
        });
      }
    });
    return lines;
  } catch {
    return [];
  }
}
