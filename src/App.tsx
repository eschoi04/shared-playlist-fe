import { BrowserRouter, Routes, Route } from "react-router-dom"
import { useState } from "react"
import Home from "./pages/Home"
import Room from "./pages/Room"
import { type Lang } from "./i18n"

function App() {
  const [lang, setLang] = useState<Lang>("ko")

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home lang={lang} setLang={setLang} />} />
        <Route path="/room/:id" element={<Room lang={lang} setLang={setLang} />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App