import type { Track, Playlist } from '../types/audio'

export class PulseAudioVaultDB {
  private db?: IDBDatabase
  async open() {
    if (this.db) return this.db
    this.db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('PulseAudioVault', 1)
      request.onupgradeneeded = () => {
        request.result.createObjectStore('tracks_meta', { keyPath: 'id' })
        request.result.createObjectStore('tracks_blobs', { keyPath: 'id' })
        request.result.createObjectStore('playlists', { keyPath: 'id' })
      }
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    return this.db
  }
  private async tx(store: string, mode: IDBTransactionMode, action: (s: IDBObjectStore) => IDBRequest) {
    const db = await this.open()
    return new Promise<IDBRequest>((resolve, reject) => {
      const transaction = db.transaction(store, mode)
      const request = action(transaction.objectStore(store))
      transaction.oncomplete = () => resolve(request)
      transaction.onerror = () => reject(transaction.error)
    })
  }
  async putMeta(track: Track) { await this.tx('tracks_meta', 'readwrite', s => s.put(track)) }
  async putBlob(id: string, blob: Blob) { await this.tx('tracks_blobs', 'readwrite', s => s.put({ id, blob })) }
  async getMeta(): Promise<Track[]> {
    const db = await this.open()
    return new Promise((resolve, reject) => {
      const request = db.transaction('tracks_meta').objectStore('tracks_meta').getAll()
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }
  async getBlob(id: string): Promise<Blob | undefined> {
    const db = await this.open()
    return new Promise((resolve, reject) => {
      const request = db.transaction('tracks_blobs').objectStore('tracks_blobs').get(id)
      request.onsuccess = () => resolve(request.result?.blob)
      request.onerror = () => reject(request.error)
    })
  }
  async deleteTrack(id: string) {
    await this.tx('tracks_meta', 'readwrite', s => s.delete(id))
    await this.tx('tracks_blobs', 'readwrite', s => s.delete(id))
  }
  async wipe() {
    const db = await this.open()
    for (const store of ['tracks_meta', 'tracks_blobs', 'playlists']) {
      await new Promise<void>((resolve, reject) => {
        const transaction = db.transaction(store, 'readwrite')
        transaction.objectStore(store).clear()
        transaction.oncomplete = () => resolve()
        transaction.onerror = () => reject(transaction.error)
      })
    }
  }
  async putPlaylist(playlist: Playlist) { await this.tx('playlists', 'readwrite', s => s.put(playlist)) }
}
