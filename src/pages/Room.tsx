/* eslint-disable react-hooks/purity */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useParams, useNavigate } from "react-router-dom"
import { translations } from "../i18n"
import type { Lang } from "../i18n"
import { useState, useEffect, useRef } from "react"
import {
  searchTracks,
  enterRoom,
  getPlaylist,
  addTrack,
  deleteTrack,
  dislikeTrack,
  getRoomInfo,
  deleteRoom,
  extendRoom,
} from "../api/api"

interface Props {
  lang: Lang
  setLang: (l: Lang) => void
}

interface Track {
  title: string
  author: string
  imageUrl: string
}

interface PlaylistTrack {
  trackId: string
  title: string
  author: string
  imageUrl: string
  dislike: number
  addedBy: string
}

const S = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #f0f0ff 0%, #e8e0ff 50%, #dbeafe 100%)",
    padding: "24px 16px",
    fontFamily: "'Nunito', sans-serif",
  } as React.CSSProperties,

  card: {
    background: "white",
    borderRadius: "24px",
    padding: "24px",
    boxShadow: "0 4px 24px rgba(124,58,237,0.10)",
    marginBottom: "16px",
  } as React.CSSProperties,

  btn: (variant: "primary" | "ghost" | "danger" | "soft") => ({
    padding: variant === "ghost" ? "8px 14px" : "12px 20px",
    borderRadius: "12px",
    fontWeight: 700,
    fontSize: variant === "ghost" ? "14px" : "15px",
    cursor: "pointer",
    border: "none",
    transition: "all 0.15s ease",
    ...(variant === "primary" && {
      background: "linear-gradient(135deg, #7c3aed, #60a5fa)",
      color: "white",
      boxShadow: "0 4px 16px rgba(124,58,237,0.30)",
    }),
    ...(variant === "ghost" && {
      background: "#f0f0ff",
      color: "#7c3aed",
    }),
    ...(variant === "danger" && {
      background: "#fff0f0",
      color: "#ef4444",
    }),
    ...(variant === "soft" && {
      background: "#f0f0ff",
      color: "#6b7280",
      fontSize: "13px",
      padding: "6px 12px",
    }),
  }) as React.CSSProperties,

  input: {
    width: "100%",
    padding: "14px 16px",
    borderRadius: "14px",
    border: "2px solid #e8e0ff",
    fontSize: "15px",
    fontWeight: 600,
    color: "#1e1b4b",
    background: "#fafafa",
    marginBottom: "10px",
    transition: "border 0.15s",
  } as React.CSSProperties,
}

export default function Room({ lang, setLang }: Props) {
  const t = translations[lang]
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [nickname, setNickname] = useState("")
  const [joined, setJoined] = useState(false)
  const [view, setView] = useState<"playlist" | "search" | "screenshot">("playlist")
  const [copied, setCopied] = useState(false)
  const [textCopied, setTextCopied] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null)
  const dislikeTimesRef = useRef<number[]>([])
  const [bubbleInfo, setBubbleInfo] = useState<{ trackId: string; message: string } | null>(null)

  const [trackQuery, setTrackQuery] = useState("")
  const [artistQuery, setArtistQuery] = useState("")
  const [searchResults, setSearchResults] = useState<Track[]>([])

  const [playlist, setPlaylist] = useState<PlaylistTrack[]>([])
  const [members, setMembers] = useState<string[]>([])
  const [roomInfo, setRoomInfo] = useState<{ createdAt: string; expiresAt: string } | null>(null)

  async function handleEnter() {
    if (!nickname.trim()) return
    await enterRoom(id!, nickname)
    setJoined(true)
  }

  async function handleCopyUrl() {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function handleCopyText() {
    const text = playlist.map((t) => `${t.title} - ${t.author}`).join("\n")
    await navigator.clipboard.writeText(text)
    setTextCopied(true)
    setTimeout(() => setTextCopied(false), 2000)
  }

  async function handleDeleteRoom() {
    if (!window.confirm(t.deleteRoomConfirm)) return
    await deleteRoom(id!)
    navigate("/")
  }

  async function handleExtendRoom() {
    if (!window.confirm(t.extendConfirm)) return
    const res = await extendRoom(id!)
    setRoomInfo((prev) => prev ? { ...prev, expiresAt: res.data.expiresAt } : prev)
  }

  async function handleSearch() {
    if (!trackQuery.trim()) return
    const data = await searchTracks(trackQuery, artistQuery)
    setSearchResults(data.data ?? [])
  }

  async function handleAddTrack(track: Track) {
    try {
      await addTrack(id!, track)
      fetchPlaylist()
      showToast(lang === "ko" ? "추가되었습니다! 🎵" : "Added! 🎵", "success")
    } catch {
      showToast(lang === "ko" ? "실패했습니다. 다시 시도해 주세요." : "Failed. Please try again.", "error")
    }
  }

  async function handleDeleteTrack(trackId: string) {
    await deleteTrack(id!, trackId)
    setPlaylist((prev) => prev.filter((t) => t.trackId !== trackId))
  }

  async function handleDislike(trackId: string) {
    const track = playlist.find((t) => t.trackId === trackId)
    if (track?.addedBy === nickname) {
      const selfMsg = lang === "ko"
        ? "자신이 추가한 곡을 싫어하다니요! 그냥 삭제하는 게 어때요? 🤦"
        : "You disliked your own song! Maybe just delete it? 🤦"
      setBubbleInfo({ trackId, message: selfMsg })
      setTimeout(() => setBubbleInfo(null), 3000)
      return
    }
    const res = await dislikeTrack(id!, trackId)
    setPlaylist((prev) =>
      prev.map((t) =>
        t.trackId === trackId ? { ...t, dislike: res?.data?.dislike !== undefined ? Number(res.data.dislike) : t.dislike + 1 } : t
      )
    )

    const getRecent = () => {
      const now = performance.now()
      const recent = [...dislikeTimesRef.current, now].filter((t) => now - t < 10000)
      dislikeTimesRef.current = recent
      return recent
    }
    const recent = getRecent()
    if (recent.length > 5) {
      dislikeTimesRef.current = []
      const addedBy = playlist.find((t) => t.trackId === trackId)?.addedBy ?? "누군가"
      const messages = [
        t.bubble1,
        lang === "ko" ? `${addedBy}님이 슬퍼하겠어요. 😭` : `${addedBy} will be heartbroken. 😭`,
        t.bubble3,
      ]
      const msg = messages[Math.floor(Math.random() * messages.length)]
      setBubbleInfo({ trackId, message: msg })
      setTimeout(() => setBubbleInfo(null), 3000)
    }
  }

  async function fetchRoomInfo() {
    const data = await getRoomInfo(id!)
    setMembers(data.data.names ?? [])
    setRoomInfo({ createdAt: data.data.createdAt, expiresAt: data.data.expiresAt })
  }

  async function fetchPlaylist() {
    const data = await getPlaylist(id!)
    setPlaylist(data.data.tracks ?? [])
  }

  useEffect(() => {
    if (!joined) return
    async function init() {
      await Promise.all([fetchPlaylist(), fetchRoomInfo()])
    }
    init()
  }, [joined])


  const Footer = () => (
    <div style={{
      textAlign: "center",
      padding: "24px 16px",
      fontSize: "11px",
      color: "#9ca3af",
      fontWeight: 600,
      lineHeight: 2,
    }}>
      <div>Built and deployed by Eunsong Choi</div>
      <div>Music data powered by Last.fm API</div>
      <div style={{ display: "flex", justifyContent: "center", gap: "12px", marginTop: "6px" }}>
        <a href="https://www.linkedin.com/in/eunsongchoi04" target="_blank" rel="noreferrer" style={{ color: "#a78bfa", textDecoration: "none", fontWeight: 700 }}>LinkedIn</a>
        <a href="https://www.github.com/eschoi04" target="_blank" rel="noreferrer" style={{ color: "#a78bfa", textDecoration: "none", fontWeight: 700 }}>GitHub</a>
        <a href="https://forms.gle/ruhd2B76yE1otKce7" target="_blank" rel="noreferrer" style={{ color: "#a78bfa", textDecoration: "none", fontWeight: 700 }}>Having an issue? Report here</a>
      </div>
      <div style={{ marginTop: "6px" }}>© 2026 SharedPlaylist</div>
    </div>
  )

  function showToast(message: string, type: "success" | "error" = "success") {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  const fmt = (iso: string) =>
    new Date(iso).toLocaleString(lang === "ko" ? "ko-KR" : "en-US", { dateStyle: "medium", timeStyle: "short" })

  /* ───── 입장 전 ───── */
  if (!joined) {
    return (
      <div style={{
        ...S.page,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}>
      {/* 언어 선택 */}
      <div style={{ position: "fixed", top: "20px", right: "20px", display: "flex", gap: "6px", zIndex: 100 }}>
        {(["ko", "en"] as Lang[]).map((l) => (
          <button key={l} onClick={() => setLang(l)} style={{
            padding: "6px 14px", borderRadius: "20px", fontWeight: 700, fontSize: "13px",
            border: "none", cursor: "pointer", fontFamily: "'Nunito', sans-serif",
            background: lang === l ? "linear-gradient(135deg, #7c3aed, #60a5fa)" : "white",
            color: lang === l ? "white" : "#7c3aed",
            boxShadow: "0 2px 8px rgba(124,58,237,0.15)",
          }}>
            {l === "ko" ? "🇰🇷 한국어" : "🇺🇸 English"}
          </button>
        ))}
      </div>


        <div style={{ ...S.card, maxWidth: "400px", width: "100%", padding: "40px 32px", textAlign: "center" }}>
          <div style={{ fontSize: "48px", marginBottom: "8px" }}>🎧</div>
          <h2 style={{
            fontSize: "22px", fontWeight: 900, marginBottom: "6px",
            background: "linear-gradient(135deg, #7c3aed, #60a5fa)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>
            {t.enterTitle}
          </h2>
          <p style={{ color: "#6b7280", fontSize: "13px", fontWeight: 600, marginBottom: "28px" }}>
            {t.enterSubtitle}
          </p>

          <input
            style={S.input}
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder={t.nicknamePlaceholder}
            onKeyDown={(e) => e.key === "Enter" && handleEnter()}
          />
          <button
            style={{ ...S.btn("primary"), width: "100%", marginTop: "4px" }}
            onClick={handleEnter}
          >
            {t.enterBtn}
          </button>
        </div>
        <Footer />
      </div>
    )
  }

  /* ───── 검색 화면 ───── */
  if (view === "search") {
    return (
      <div style={S.page}>
      {/* 토스트 */}
      {toast && (
        <div style={{
          position: "fixed",
          top: "80px",
          left: "50%",
          transform: "translateX(-50%)",
          background: toast.type === "success" ? "#1e1b4b" : "#ef4444",
          color: "white",
          padding: "14px 24px",
          borderRadius: "20px",
          fontSize: "14px",
          fontWeight: 700,
          boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
          zIndex: 999,
          whiteSpace: "nowrap",
          animation: "fadeOut 3s ease forwards",
        }}>
          {toast.message}
        </div>
      )}
      {/* 언어 선택 */}
      <div style={{ position: "fixed", top: "20px", right: "20px", display: "flex", gap: "6px", zIndex: 100 }}>
        {(["ko", "en"] as Lang[]).map((l) => (
          <button key={l} onClick={() => setLang(l)} style={{
            padding: "6px 14px", borderRadius: "20px", fontWeight: 700, fontSize: "13px",
            border: "none", cursor: "pointer", fontFamily: "'Nunito', sans-serif",
            background: lang === l ? "linear-gradient(135deg, #7c3aed, #60a5fa)" : "white",
            color: lang === l ? "white" : "#7c3aed",
            boxShadow: "0 2px 8px rgba(124,58,237,0.15)",
          }}>
            {l === "ko" ? "🇰🇷 한국어" : "🇺🇸 English"}
          </button>
        ))}
      </div>

        <div style={{ maxWidth: "560px", margin: "0 auto" }}>
          <button style={{ ...S.btn("ghost"), marginBottom: "16px" }} onClick={() => setView("playlist")}>
            ← 플레이리스트로
          </button>

          <div style={S.card}>
            <h2 style={{ fontSize: "20px", fontWeight: 900, marginBottom: "16px" }}>{t.searchTitle}</h2>
            <input
              style={S.input}
              value={trackQuery}
              onChange={(e) => setTrackQuery(e.target.value)}
              placeholder={t.trackPlaceholder}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
            <input
              style={S.input}
              value={artistQuery}
              onChange={(e) => setArtistQuery(e.target.value)}
              placeholder={t.artistPlaceholder}
            />
            <button style={{ ...S.btn("primary"), width: "100%" }} onClick={handleSearch}>
              {t.searchBtn}
            </button>
          </div>

          {searchResults.length > 0 && (
            <div style={S.card}>
              <h3 style={{ fontSize: "15px", fontWeight: 800, color: "#6b7280", marginBottom: "14px" }}>
                {t.searchResults} {searchResults.length}
              </h3>
              <ul style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {searchResults.map((track) => (
                  <li
                    key={`${track.title}-${track.author}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      padding: "10px",
                      borderRadius: "14px",
                      background: "#fafafa",
                    }}
                  >
                    <div style={{
                      width: "44px", height: "44px", borderRadius: "10px",
                      background: "linear-gradient(135deg, #e8e0ff, #dbeafe)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "20px", flexShrink: 0,
                    }}>
                      {track.imageUrl ? (
                        <img src={track.imageUrl} width="44" height="44" style={{ borderRadius: "10px", objectFit: "cover" }} />
                      ) : "🎵"}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: "14px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {track.title}
                      </div>
                      <div style={{ color: "#6b7280", fontSize: "12px", fontWeight: 600 }}>{track.author}</div>
                    </div>
                    <button style={S.btn("primary")} onClick={() => handleAddTrack(track)}>
                      + 추가
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <Footer />
      </div>
    )
  }

  /* ───── 스크린샷 화면 ───── */
  if (view === "screenshot") {
    return (
      <div style={{
        position: "relative",
        minHeight: "100vh",
        background: "white",
        padding: "48px 32px",
        fontFamily: "'Nunito', sans-serif",
      }}>
        <div style={{ maxWidth: "480px", margin: "0 auto" }}>
          <button
            onClick={() => setView("playlist")}
            style={{ ...S.btn("ghost"), marginBottom: "32px" }}
          >
            {t.backBtn}
          </button>

          <h2 style={{
            fontSize: "22px", fontWeight: 900, marginBottom: "6px",
            background: "linear-gradient(135deg, #7c3aed, #60a5fa)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>
            {t.sharedPlaylist}
          </h2>
          <p style={{ color: "#6b7280", fontSize: "13px", fontWeight: 600, marginBottom: "32px" }}>
            {playlist.length} {t.tracks}
          </p>

          <div style={{
            marginBottom: "24px",
            padding: "14px 16px",
            background: "#f5f0ff",
            borderRadius: "14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
          }}>
            <span style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280" }}>
  {t.textExportDesc}
            </span>
            <button
              onClick={handleCopyText}
              style={{
                padding: "8px 14px", borderRadius: "10px", fontWeight: 700, fontSize: "13px",
                border: "none", cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0,
                fontFamily: "'Nunito', sans-serif",
                background: textCopied ? "#d1fae5" : "linear-gradient(135deg, #7c3aed, #60a5fa)",
                color: textCopied ? "#065f46" : "white",
              }}
            >
              {textCopied ? t.textCopied : t.textCopyBtn}
            </button>
          </div>

          <ul style={{ display: "flex", flexDirection: "column", gap: "0px" }}>
            {playlist.map((track, i) => (
              <li
                key={track.trackId}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "16px",
                  padding: "14px 0",
                  borderBottom: i < playlist.length - 1 ? "1px solid #f0f0f0" : "none",
                }}
              >
                <span style={{ width: "24px", textAlign: "right", fontSize: "13px", fontWeight: 800, color: "#a78bfa", flexShrink: 0 }}>
                  {i + 1}
                </span>
                <div>
                  <div style={{ fontWeight: 800, fontSize: "15px", color: "#1e1b4b", fontFamily: "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif" }}>{track.title}</div>
                  <div style={{ fontWeight: 600, fontSize: "13px", color: "#6b7280", fontFamily: "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif" }}>{track.author}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <Footer />
      </div>
    )
  }

  /* ───── 플레이리스트 화면 ───── */
  return (
    <div style={S.page}>
      {/* 토스트 */}
      {toast && (
        <div style={{
          position: "fixed",
          top: "80px",
          left: "50%",
          transform: "translateX(-50%)",
          background: toast.type === "success" ? "#1e1b4b" : "#ef4444",
          color: "white",
          padding: "14px 24px",
          borderRadius: "20px",
          fontSize: "14px",
          fontWeight: 700,
          boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
          zIndex: 999,
          whiteSpace: "nowrap",
          animation: "fadeOut 3s ease forwards",
        }}>
          {toast.message}
        </div>
      )}

      <div style={{ maxWidth: "560px", margin: "0 auto" }}>

        {/* 헤더 카드 */}
        <div style={{ ...S.card, background: "linear-gradient(135deg, #7c3aed, #60a5fa)", color: "white" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
            <div>
              <div style={{ fontSize: "13px", fontWeight: 700, opacity: 0.8, marginBottom: "4px" }}>{t.sharedPlaylist}</div>
              <h2 style={{ fontSize: "20px", fontWeight: 900, letterSpacing: "-0.3px" }}>
                {t.ourPlaylist}
              </h2>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={handleCopyUrl}
                style={{
                  background: "rgba(255,255,255,0.25)",
                  color: "white",
                  padding: "8px 14px",
                  borderRadius: "10px",
                  fontWeight: 700,
                  fontSize: "13px",
                  border: "none",
                  cursor: "pointer",
                  backdropFilter: "blur(4px)",
                }}
              >
                {copied ? t.copied : t.share}
              </button>
              <button
                onClick={handleExtendRoom}
                style={{
                  background: "rgba(255,255,255,0.20)",
                  color: "white",
                  padding: "8px 14px",
                  borderRadius: "10px",
                  fontWeight: 700,
                  fontSize: "13px",
                  border: "none",
                  cursor: "pointer",
                  backdropFilter: "blur(4px)",
                }}
              >
                {t.extend}
              </button>
            </div>
          </div>

          {/* 멤버 */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "12px" }}>
            {members.map((m) => (
              <span key={m} style={{
                background: "rgba(255,255,255,0.25)",
                backdropFilter: "blur(4px)",
                borderRadius: "20px",
                padding: "4px 12px",
                fontSize: "13px",
                fontWeight: 700,
              }}>
                {m === nickname ? `${m} ${t.me}` : m}
              </span>
            ))}
          </div>

          {/* 날짜 */}
          {roomInfo && (
            <div style={{ fontSize: "11px", opacity: 0.75, fontWeight: 600 }}>
              {t.createdAt} {fmt(roomInfo.createdAt)} · {t.expiresAt} {fmt(roomInfo.expiresAt)}
            </div>
          )}
        </div>

        {/* 추가 버튼 */}
        <button
          style={{ ...S.btn("primary"), width: "100%", marginBottom: "16px", padding: "14px" }}
          onClick={() => setView("search")}
        >
          {t.addTrack}
        </button>

        {/* 룸 삭제 */}
        <button
          onClick={handleDeleteRoom}
          style={{
            width: "100%",
            marginBottom: "16px",
            padding: "12px",
            borderRadius: "14px",
            background: "#fff0f0",
            border: "1.5px solid #fecaca",
            color: "#ef4444",
            fontWeight: 800,
            fontSize: "14px",
            cursor: "pointer",
          }}
        >
          {t.deleteRoom}
        </button>

        {/* 스크린샷 안내 */}
        <div style={{
          background: "white",
          borderRadius: "20px",
          padding: "18px 20px",
          marginBottom: "16px",
          boxShadow: "0 4px 24px rgba(124,58,237,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
        }}>
          <p style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", lineHeight: 1.5, margin: 0 }}>
            {t.screenshotDesc.split("\n")[0]}<br />
            {t.screenshotDesc.split("\n")[1]}
          </p>
          <button
            style={{ ...S.btn("ghost"), whiteSpace: "nowrap", flexShrink: 0 }}
            onClick={() => setView("screenshot")}
          >
            {t.screenshotBtn}
          </button>
        </div>

        {/* 플레이리스트 */}
        <div style={S.card}>
          <h3 style={{ fontSize: "16px", fontWeight: 900, marginBottom: "16px" }}>
            {t.playlistTitle} <span style={{ color: "#a78bfa" }}>{playlist.length}</span>
          </h3>

          {/* 🏆 Dislike Awards */}
          {(() => {
            const scores: Record<string, number> = {}
            playlist.forEach((t) => {
              if (t.dislike > 0) scores[t.addedBy] = (scores[t.addedBy] ?? 0) + t.dislike
            })
            const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]).slice(0, 3)
            if (ranked.length === 0) return null
            const medals = ["🥇", "🥈", "🥉"]
            const confetti = ["🎊","🎉","✨","💫","🎈","🎀","⭐️","🌟"]
            return (
              <div style={{
                background: "linear-gradient(135deg, #1e1b4b 0%, #4c1d95 50%, #7c3aed 100%)",
                borderRadius: "20px",
                padding: "20px",
                marginBottom: "20px",
                position: "relative",
                overflow: "hidden",
              }}>
                {/* 콘페티 배경 */}
                {confetti.map((c, ci) => (
                  <span key={ci} style={{
                    position: "absolute",
                    fontSize: ci % 2 === 0 ? "18px" : "13px",
                    top: `${[10,5,15,8,2,18,6,12][ci]}%`,
                    left: `${[5,18,30,45,58,70,82,92][ci]}%`,
                    opacity: 0.25,
                    transform: `rotate(${ci * 37}deg)`,
                    pointerEvents: "none",
                  }}>{c}</span>
                ))}

                {/* 타이틀 */}
                <div style={{ textAlign: "center", marginBottom: "16px", position: "relative" }}>
                  <div style={{ fontSize: "11px", fontWeight: 700, color: "rgba(255,255,255,0.6)", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "4px" }}>
                    {t.awardsTonight}
                  </div>
                  <div style={{ fontSize: "20px", fontWeight: 900, color: "white", letterSpacing: "-0.5px" }}>
                    Dislike Awards
                  </div>
                  <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.6)", fontWeight: 600, marginTop: "4px" }}>
                    {t.awardsDesc}
                  </div>
                </div>

                {/* 1등 - 크게 */}
                {ranked[0] && (
                  <div style={{
                    textAlign: "center",
                    background: "rgba(255,255,255,0.12)",
                    borderRadius: "16px",
                    padding: "16px",
                    marginBottom: "10px",
                    backdropFilter: "blur(4px)",
                    border: "1px solid rgba(255,255,255,0.15)",
                  }}>
                    <div style={{ fontSize: "36px", marginBottom: "4px" }}>🥇</div>
                    <div style={{ fontSize: "20px", fontWeight: 900, color: "white", marginBottom: "4px" }}>
                      {ranked[0][0]}
                    </div>
                    <div style={{
                      display: "inline-block",
                      background: "rgba(239,68,68,0.3)",
                      border: "1px solid rgba(239,68,68,0.5)",
                      borderRadius: "20px",
                      padding: "3px 12px",
                      fontSize: "13px",
                      fontWeight: 700,
                      color: "#fca5a5",
                    }}>
                      👎 {ranked[0][1]}
                    </div>
                  </div>
                )}

                {/* 2,3등 - 나란히 */}
                {ranked.slice(1).length > 0 && (
                  <div style={{ display: "flex", gap: "8px" }}>
                    {ranked.slice(1).map(([name, count], i) => (
                      <div key={name} style={{
                        flex: 1,
                        textAlign: "center",
                        background: "rgba(255,255,255,0.08)",
                        borderRadius: "14px",
                        padding: "12px 8px",
                        border: "1px solid rgba(255,255,255,0.1)",
                      }}>
                        <div style={{ fontSize: "24px", marginBottom: "4px" }}>{medals[i + 1]}</div>
                        <div style={{ fontSize: "14px", fontWeight: 800, color: "rgba(255,255,255,0.85)", marginBottom: "4px" }}>
                          {name}
                        </div>
                        <div style={{ fontSize: "12px", fontWeight: 700, color: "rgba(255,255,255,0.5)" }}>
                          👎 {count}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })()}

          {playlist.length === 0 ? (
            <div style={{ textAlign: "center", padding: "32px 0", color: "#6b7280" }}>
              <div style={{ fontSize: "40px", marginBottom: "8px" }}>🎧</div>
              <div style={{ fontWeight: 700, fontSize: "14px" }}>{t.noTracks}</div>
              <div style={{ fontSize: "13px", marginTop: "4px" }}>{t.noTracksDesc}</div>
            </div>
          ) : (
            <ul style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {playlist.map((track, i) => (
                <li
                  key={track.trackId}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "12px",
                    borderRadius: "16px",
                    background: i % 2 === 0 ? "#fafafa" : "#f5f0ff",
                  }}
                >
                  {/* 순번 */}
                  <div style={{
                    width: "24px", textAlign: "center",
                    fontSize: "12px", fontWeight: 800, color: "#a78bfa", flexShrink: 0,
                  }}>
                    {i + 1}
                  </div>

                  {/* 이미지 */}
                  <div style={{
                    width: "44px", height: "44px", borderRadius: "10px",
                    background: "linear-gradient(135deg, #e8e0ff, #dbeafe)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "20px", flexShrink: 0, overflow: "hidden",
                  }}>
                    {track.imageUrl ? (
                      <img src={track.imageUrl} width="44" height="44" style={{ objectFit: "cover" }} />
                    ) : "🎵"}
                  </div>

                  {/* 정보 */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: "14px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {track.title}
                    </div>
                    <div style={{ color: "#6b7280", fontSize: "12px", fontWeight: 600 }}>
                      {track.author} · <span style={{ color: "#a78bfa" }}>{t.by} {track.addedBy}</span>
                    </div>
                  </div>

                  {/* 액션 */}
                  <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                    <div style={{ position: "relative" }}>
                      <button style={S.btn("soft")} onClick={() => handleDislike(track.trackId)}>
                        👎 {track.dislike}
                      </button>
                      {bubbleInfo?.trackId === track.trackId && (
                        <div style={{
                          position: "fixed",
                          bottom: "32px",
                          left: "50%",
                          transform: "translateX(-50%)",
                          background: "#1e1b4b",
                          color: "white",
                          padding: "12px 20px",
                          borderRadius: "20px",
                          fontSize: "13px",
                          fontWeight: 700,
                          whiteSpace: "nowrap",
                          boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
                          zIndex: 999,
                          maxWidth: "calc(100vw - 48px)",
                          textAlign: "center",
                        }}>
                          {bubbleInfo.message}
                        </div>
                      )}
                    </div>
                    {track.addedBy === nickname && (
                      <button style={S.btn("danger")} onClick={() => handleDeleteTrack(track.trackId)}>
                        🗑
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      <Footer />
      </div>
    </div>
  )
}