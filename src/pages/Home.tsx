import { useNavigate } from "react-router-dom"
import { createRoom } from "../api/api"
import { translations } from "../i18n"
import type { Lang } from "../i18n"

interface Props {
  lang: Lang
  setLang: (l: Lang) => void
}

export default function Home({ lang, setLang }: Props) {
  const navigate = useNavigate()
  const t = translations[lang]

  async function handleCreateRoom() {
    const res = await createRoom()
    navigate(`/room/${res.data.publicId}`)
  }

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(135deg, #f0f0ff 0%, #e8e0ff 50%, #dbeafe 100%)",
      padding: "24px",
    }}>
      <div style={{ position: "fixed", top: "-80px", right: "-80px", width: "320px", height: "320px", borderRadius: "50%", background: "radial-gradient(circle, rgba(167,139,250,0.25) 0%, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "fixed", bottom: "-60px", left: "-60px", width: "260px", height: "260px", borderRadius: "50%", background: "radial-gradient(circle, rgba(96,165,250,0.2) 0%, transparent 70%)", pointerEvents: "none" }} />

      {/* 언어 선택 */}
      <div style={{ position: "fixed", top: "20px", right: "20px", display: "flex", gap: "6px" }}>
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

      <div style={{
        background: "white", borderRadius: "32px", padding: "48px 40px",
        boxShadow: "0 8px 40px rgba(124, 58, 237, 0.15)",
        textAlign: "center", maxWidth: "400px", width: "100%",
      }}>
        <div style={{ fontSize: "56px", marginBottom: "12px" }}>🎵</div>
        <h1 style={{
          fontSize: "28px", fontWeight: 900, marginBottom: "8px", letterSpacing: "-0.5px",
          background: "linear-gradient(135deg, #7c3aed, #60a5fa)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
        }}>
          {t.homeTitle}
        </h1>
        <p style={{ color: "#6b7280", fontSize: "15px", fontWeight: 600, marginBottom: "36px" }}>
          {t.homeSubtitle}
        </p>
        <button
          onClick={handleCreateRoom}
          style={{
            width: "100%", padding: "16px", borderRadius: "16px",
            background: "linear-gradient(135deg, #7c3aed, #60a5fa)",
            color: "white", fontSize: "16px", fontWeight: 800,
            boxShadow: "0 4px 20px rgba(124, 58, 237, 0.35)",
            border: "none", cursor: "pointer", fontFamily: "'Nunito', sans-serif",
          }}
          onMouseOver={e => (e.currentTarget.style.transform = "translateY(-2px)")}
          onMouseOut={e => (e.currentTarget.style.transform = "translateY(0)")}
        >
          {t.createRoom}
        </button>
      </div>
      <div style={{ textAlign: "center", padding: "24px 16px", fontSize: "11px", color: "#9ca3af", fontWeight: 600, lineHeight: 2 }}>
        <div>Built and deployed by Eunsong Choi</div>
        <div>Music data powered by Last.fm API</div>
        <div style={{ display: "flex", justifyContent: "center", gap: "12px", marginTop: "6px" }}>
          <a href="https://www.linkedin.com/in/eunsongchoi04" target="_blank" rel="noreferrer" style={{ color: "#a78bfa", textDecoration: "none", fontWeight: 700 }}>LinkedIn</a>
          <a href="https://www.github.com/eschoi04" target="_blank" rel="noreferrer" style={{ color: "#a78bfa", textDecoration: "none", fontWeight: 700 }}>GitHub</a>
          <a href="https://forms.gle/ruhd2B76yE1otKce7" target="_blank" rel="noreferrer" style={{ color: "#a78bfa", textDecoration: "none", fontWeight: 700 }}>Having an issue? Report here</a>
        </div>
        <div style={{ marginTop: "6px" }}>© 2026 SharedPlaylist</div>
      </div>
    </div>
  )
}