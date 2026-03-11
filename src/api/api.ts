const API_BASE = import.meta.env.PROD
  ? "https://api.shared-playlist.com/api/v1"
  : "/api/v1"
async function request(url: string, options?: RequestInit) {
  const res = await fetch(`${API_BASE}${url}`, {
    credentials: "include",
    ...options,
  })

  if (!res.ok) {
    throw new Error(`API Error: ${res.status}`)
  }

  if (res.status === 204) return null

  return res.json()
}

/* ---------------- Room ---------------- */

export function createRoom() {
  return request("/rooms", {
    method: "POST",
  })
}

export function enterRoom(publicId: string, nickname: string) {
  return request(`/rooms/${publicId}/enter`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: nickname }),
  })
}

export function extendRoom(publicId: string) {
  return request(`/rooms/${publicId}`, {
    method: "PATCH",
  })
}

export function deleteRoom(publicId: string) {
  return request(`/rooms/${publicId}`, {
    method: "DELETE",
  })
}

/* ---------------- Track Search ---------------- */

export function searchTracks(track: string, artist?: string) {
  const params = new URLSearchParams({ track })
  if (artist) params.append("artist", artist)

  // credentials: "include" 이미 request()에 포함됨 → AuthGuard 통과
  return request(`/tracks/search?${params.toString()}`)
}

export function getRoomInfo(publicId: string) {
  return request(`/rooms/${publicId}`)
}

/* ---------------- Room Tracks ---------------- */

export function getPlaylist(publicId: string, cursor?: string) {
  const params = cursor ? `?cursor=${cursor}` : ""
  return request(`/rooms/${publicId}/tracks${params}`)
}

export function addTrack(
  publicId: string,
  track: { title: string; author: string; imageUrl: string }
) {
  return request(`/rooms/${publicId}/tracks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(track),
  })
}

export function deleteTrack(publicId: string, trackId: string) {
  return request(`/rooms/${publicId}/tracks/${trackId}`, {
    method: "DELETE",
  })
}

export function dislikeTrack(publicId: string, trackId: string) {
  return request(`/rooms/${publicId}/tracks/${trackId}`, {
    method: "PATCH",
  })
}

export function getUserTracks(publicId: string, userId: string, cursor?: string) {
  const params = cursor ? `?cursor=${cursor}` : ""
  return request(`/rooms/${publicId}/users/${userId}/tracks${params}`)
}