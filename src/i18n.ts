export const translations = {
  ko: {
    // Home
    homeTitle: "Shared Playlist",
    homeSubtitle: "친구들과 같이 만드는 플레이리스트 ✨",
    createRoom: "🚀 방 만들기",

    // Enter
    enterTitle: "방에 입장하기",
    enterSubtitle: "닉네임을 입력하고 시작해봐요 ✌️",
    nicknamePlaceholder: "닉네임 입력",
    enterBtn: "🚀 입장하기",

    // Playlist
    sharedPlaylist: "🎵 Shared Playlist",
    ourPlaylist: "우리의 플레이리스트",
    share: "🔗 공유",
    copied: "✅ 복사됨",
    extend: "📅 +7일",
    addTrack: "🎵 음악 추가하기",
    deleteRoom: "🗑 룸 삭제하기",
    deleteRoomConfirm: "정말 삭제하시겠습니까? 삭제된 룸은 복구되지 않아요. 🥲",
    extendConfirm: "룸 만료일을 7일 연장할까요? 📅",
    screenshotBtn: "📸 캡처용",
    textExportDesc: "잘 안 된다면? 텍스트로 익스포트하세요.",
    textCopyBtn: "📋 텍스트 복사",
    textCopied: "✅ 복사됨",
    screenshotDesc: "각자 곡을 추가하고, 원하는 스트리밍 앱에서\n캡처 화면으로 편하게 플레이리스트를 생성하세요! 🎧",
    playlistTitle: "🎶 플레이리스트",
    noTracks: "아직 트랙이 없어요",
    noTracksDesc: "음악을 추가해봐요!",
    createdAt: "🕐 생성",
    expiresAt: "만료",
    by: "by",
    members: "참여중",
    me: "👑",

    // Search
    searchTitle: "🔍 음악 검색",
    backToPlaylist: "← 플레이리스트로",
    trackPlaceholder: "곡 제목",
    artistPlaceholder: "아티스트 (선택)",
    searchBtn: "검색하기 🎵",
    searchResults: "검색 결과",
    addBtn: "+ 추가",

    // Screenshot
    backBtn: "← 돌아가기",
    tracks: "곡",

    // Awards
    awardsTonight: "🎬 Tonight's",
    awardsTitle: "Dislike Awards",
    awardsDesc: "이런, 곡을 몇 개 삭제하는 게 좋겠어요!",

    // Bubble messages
    bubble1: "그렇게 별로인가요? 😢",
    bubble3: "당신은 얼마나 좋은 곡을 추가했는지 두고 봐요. 🙄",
    memberProTip: "💡 Pro tip! 멤버 이름을 클릭하면 각자가 추가한 곡을 볼 수 있어요.",
  },
  en: {
    // Home
    homeTitle: "Shared Playlist",
    homeSubtitle: "Build a playlist together with friends ✨",
    createRoom: "🚀 Create Room",

    // Enter
    enterTitle: "Join the Room",
    enterSubtitle: "Enter your nickname to get started ✌️",
    nicknamePlaceholder: "Your nickname",
    enterBtn: "🚀 Join",

    // Playlist
    sharedPlaylist: "🎵 Shared Playlist",
    ourPlaylist: "Our Playlist",
    share: "🔗 Share",
    copied: "✅ Copied!",
    extend: "📅 +7 days",
    addTrack: "🎵 Add Music",
    deleteRoom: "🗑 Delete Room",
    deleteRoomConfirm: "Are you sure? This can't be undone. 🥲",
    extendConfirm: "Extend room expiry by 7 days? 📅",
    screenshotBtn: "📸 Screenshot",
    textExportDesc: "Not working? Export as text.",
    textCopyBtn: "📋 Copy as Text",
    textCopied: "✅ Copied!",
    screenshotDesc: "Add your songs, then use the screenshot\nto easily create a playlist in your streaming app! 🎧",
    playlistTitle: "🎶 Playlist",
    noTracks: "No tracks yet",
    noTracksDesc: "Add some music!",
    createdAt: "🕐 Created",
    expiresAt: "Expires",
    by: "by",
    members: "Members",
    me: "👑",

    // Search
    searchTitle: "🔍 Search Music",
    backToPlaylist: "← Back to Playlist",
    trackPlaceholder: "Track title",
    artistPlaceholder: "Artist (optional)",
    searchBtn: "Search 🎵",
    searchResults: "Results",
    addBtn: "+ Add",

    // Screenshot
    backBtn: "← Back",
    tracks: "tracks",

    // Awards
    awardsTonight: "🎬 Tonight's",
    awardsTitle: "Dislike Awards",
    awardsDesc: "Yikes, maybe delete a few tracks!",

    // Bubble messages
    bubble1: "Really that bad? 😢",
    bubble3: "Let's see how good YOUR songs are. 🙄",
    memberProTip: "💡 Pro tip! Click a member's name to see the tracks they added.",
  },
} as const

export type Lang = keyof typeof translations
export type T = typeof translations["ko"]