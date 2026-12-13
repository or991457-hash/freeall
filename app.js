/* =========================================================
   freeall — app directory behaviour
   ========================================================= */

const ICONS = {
  package: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>`,
  browser: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.7"/><path d="m15.5 8.5-2.1 5-4.9 2 2.1-5 4.9-2Z" fill="currentColor"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 21s8-3.5 8-10V5.5L12 2.5 4 5.5V11c0 6.5 8 10 8 10Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="m8.5 11.5 2.3 2.3 4.7-4.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  key: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="8" cy="15.5" r="4.5" stroke="currentColor" stroke-width="1.7"/><path d="m11.2 12.3 8.3-8.3M16.5 7l2.5 2.5M14 9.5l2.5 2.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`,
  lock: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4.5" y="10" width="15" height="10.5" rx="3" stroke="currentColor" stroke-width="1.7"/><path d="M8 10V7.2a4 4 0 0 1 8 0V10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="12" cy="15.3" r="1.7" fill="currentColor"/></svg>`,
  shieldKey: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 21s8-3.5 8-10V5.5L12 2.5 4 5.5V11c0 6.5 8 10 8 10Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="10.5" r="2.3" stroke="currentColor" stroke-width="1.6"/><path d="M12 12.8V16" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  play: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 5.5v13l10-6.5L8 5.5Z" fill="currentColor"/></svg>`,
  map: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 21s7-6.8 7-12a7 7 0 1 0-14 0c0 5.2 7 12 7 12Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="9" r="2.6" stroke="currentColor" stroke-width="1.7"/></svg>`,
  podcast: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="2.6" fill="currentColor"/><path d="M7.4 7.4a6.5 6.5 0 0 0 0 9.2M16.6 7.4a6.5 6.5 0 0 1 0 9.2M4.3 4.3a11 11 0 0 0 0 15.4M19.7 4.3a11 11 0 0 1 0 15.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`,
  chat: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.6 8.6 0 0 1-3.4-.7L4 20l1.4-4A7.4 7.4 0 0 1 4 11.5 7.5 7.5 0 0 1 12 4a7.5 7.5 0 0 1 8 7.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="8.5" cy="11.5" r="1" fill="currentColor"/><circle cx="12" cy="11.5" r="1" fill="currentColor"/><circle cx="15.5" cy="11.5" r="1" fill="currentColor"/></svg>`,
  video: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="6.5" width="12.5" height="11" rx="3" stroke="currentColor" stroke-width="1.7"/><path d="m15.5 11 5-3v8l-5-3v-2Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>`,
  devices: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2.5" y="4.5" width="13" height="9.5" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M6 18h6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><rect x="16.5" y="9" width="5" height="10.5" rx="1.7" stroke="currentColor" stroke-width="1.7"/><path d="M18.5 17.2h1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  sync: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 7.5h-5.5V2M4 16.5h5.5V22" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M18.5 12a6.5 6.5 0 0 0-11-4.7L4 10M5.5 12a6.5 6.5 0 0 0 11 4.7L20 14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`,
  terminal: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2.5" y="4" width="19" height="16" rx="3" stroke="currentColor" stroke-width="1.7"/><path d="m6.5 9 3 3-3 3M12.5 15h5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  globe: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.7"/><path d="M3.5 9h17M3.5 15h17M12 3c2.5 2.4 3.8 5.4 3.8 9S14.5 18.6 12 21c-2.5-2.4-3.8-5.4-3.8-9S9.5 5.4 12 3Z" stroke="currentColor" stroke-width="1.5"/></svg>`,
  grid: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="3" width="7.5" height="7.5" rx="2.2" fill="currentColor"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2.2" fill="currentColor" opacity=".55"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2.2" fill="currentColor" opacity=".55"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2.2" fill="currentColor"/></svg>`,
  star: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2.5 2.9 5.9 6.6.9-4.8 4.6 1.2 6.5L12 17.3l-5.9 3.1 1.2-6.5L2.5 9.3l6.6-.9L12 2.5Z"/></svg>`,
  arrow: `<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  download: `<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 3v10M6 9l4 4 4-4M4 16.5h12" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  external: `<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M6 14 14 6M8 6h6v6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  check: `<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m4 10.5 4 4 8-9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
};

const BASE_CATEGORIES = [
  { key: "all", label: "All apps" },
  { key: "essentials", label: "Essentials" },
  { key: "privacy", label: "Privacy" },
  { key: "media", label: "Media" },
  { key: "tools", label: "Tools" },
  { key: "navigation", label: "Navigation" },
  { key: "communication", label: "Communication" },
  { key: "personalization", label: "Personalization" }
];

let CATEGORIES = [...BASE_CATEGORIES];

const FALLBACK_APPS = [
  {
    id: "fdroid",
    name: "F-Droid",
    developer: "F-Droid Limited",
    category: "Essentials",
    categoryKey: "essentials",
    tagline: "The app store built for free and open-source Android apps.",
    description: "F-Droid is a community-run app store that only ships free and open-source software. Browse thousands of apps, install them without an account, and get automatic updates — no ads, no tracking, no strings attached.",
    rating: 4.6,
    downloads: "10M+",
    size: "12 MB",
    version: "1.22",
    license: "GPLv3",
    updated: "May 2026",
    color1: "#1e88e5",
    color2: "#5bb8ff",
    icon: "package",
    featured: true,
    added: 20260510,
    features: ["Curated open-source catalogue", "No account or tracking", "Automatic app updates", "Reproducible builds for many apps"],
    tags: ["App store", "Open source", "No account"],
    url: "https://f-droid.org/"
  },
  {
    id: "firefox",
    name: "Firefox",
    developer: "Mozilla",
    category: "Essentials",
    categoryKey: "essentials",
    tagline: "Fast, private browsing backed by a nonprofit.",
    description: "Firefox for Android brings a clean browsing experience with strong tracking protection, private tabs, and a browser engine that isn't owned by an ad company. Sync bookmarks and passwords privately across devices if you want — or don't.",
    rating: 4.3,
    downloads: "1B+",
    size: "92 MB",
    version: "141.0",
    license: "MPL 2.0",
    updated: "Jun 2026",
    color1: "#ff7139",
    color2: "#ffb03a",
    icon: "browser",
    featured: true,
    added: 20260602,
    features: ["Enhanced tracking protection", "Private browsing mode", "Optional cross-device sync", "Open-source engine"],
    tags: ["Browser", "Privacy", "Nonprofit"],
    url: "https://www.mozilla.org/firefox/browsers/mobile/android/"
  },
  {
    id: "signal",
    name: "Signal",
    developer: "Signal Foundation",
    category: "Privacy",
    categoryKey: "privacy",
    tagline: "Private messaging that actually keeps its promises.",
    description: "Signal is a nonprofit messaging app with end-to-end encryption switched on by default. Send texts, make calls, share photos, and start group chats without ads, tracking, or a data-hungry business model.",
    rating: 4.7,
    downloads: "100M+",
    size: "78 MB",
    version: "7.42",
    license: "GPLv3",
    updated: "Jun 2026",
    color1: "#3a76f0",
    color2: "#8db2ff",
    icon: "chat",
    featured: true,
    added: 20260608,
    features: ["End-to-end encryption by default", "No ads or tracking", "Group chats and calls", "Disappearing messages"],
    tags: ["Messaging", "Encrypted", "Nonprofit"],
    url: "https://signal.org/download/android/"
  },
  {
    id: "bitwarden",
    name: "Bitwarden",
    developer: "Bitwarden Inc.",
    category: "Privacy",
    categoryKey: "privacy",
    tagline: "An open-source password manager for every device.",
    description: "Bitwarden keeps your logins, passkeys, cards, and notes in an encrypted vault. The apps and server code are open source, the free plan covers unlimited passwords, and you can self-host if you like to own the whole stack.",
    rating: 4.6,
    downloads: "5M+",
    size: "42 MB",
    version: "2026.5",
    license: "GPLv3",
    updated: "May 2026",
    color1: "#175ddc",
    color2: "#4c8dff",
    icon: "key",
    featured: true,
    added: 20260522,
    features: ["Unlimited passwords on the free plan", "End-to-end encrypted vault", "Passkeys and autofill", "Open-source and self-hostable"],
    tags: ["Passwords", "Security", "Open source"],
    url: "https://bitwarden.com/download/"
  },
  {
    id: "keepassdx",
    name: "KeePassDX",
    developer: "Kunzisoft",
    category: "Privacy",
    categoryKey: "privacy",
    tagline: "A beautiful offline vault for your passwords.",
    description: "KeePassDX is a modern Android client for the KeePass database format. Your encrypted vault stays on your device — no subscription, no cloud account, no one else holding the keys. Pair it with Syncthing if you want to sync safely.",
    rating: 4.5,
    downloads: "1M+",
    size: "24 MB",
    version: "4.3",
    license: "GPLv3",
    updated: "Apr 2026",
    color1: "#26a65b",
    color2: "#72e09e",
    icon: "lock",
    featured: false,
    added: 20260426,
    features: ["Offline KeePass-compatible database", "Fingerprint and key-file unlock", "Material You theming", "No subscription or account"],
    tags: ["Passwords", "Offline", "KeePass"],
    url: "https://www.keepassdx.com/"
  },
  {
    id: "aegis",
    name: "Aegis Authenticator",
    developer: "Beem Development",
    category: "Privacy",
    categoryKey: "privacy",
    tagline: "Two-factor codes without the cloud.",
    description: "Aegis keeps your one-time password tokens encrypted on your phone. It supports TOTP and HOTP, lets you back up your vault, and includes a polished searchable interface. No online account, no sync service, no lock-in.",
    rating: 4.7,
    downloads: "500K+",
    size: "12 MB",
    version: "3.2",
    license: "GPLv3",
    updated: "Mar 2026",
    color1: "#f5a623",
    color2: "#ffd479",
    icon: "shieldKey",
    featured: false,
    added: 20260318,
    features: ["Encrypted local vault", "TOTP and HOTP support", "Manual encrypted backups", "Import from other authenticators"],
    tags: ["2FA", "Security", "Offline"],
    url: "https://getaegis.app/"
  },
  {
    id: "vlc",
    name: "VLC for Android",
    developer: "VideoLAN",
    category: "Media",
    categoryKey: "media",
    tagline: "Plays everything. Watches nothing.",
    description: "VLC is the famously flexible media player that opens almost any video or audio format without extra codecs. It handles local files, network streams, subtitles, and audio tracks with zero ads and zero telemetry.",
    rating: 4.8,
    downloads: "300M+",
    size: "58 MB",
    version: "3.6.4",
    license: "GPLv2",
    updated: "Jun 2026",
    color1: "#ff6b00",
    color2: "#ffb03a",
    icon: "play",
    featured: true,
    added: 20260611,
    features: ["Plays virtually every format", "Subtitles and multiple audio tracks", "Network streams and local files", "No ads or tracking"],
    tags: ["Video player", "Music", "Offline"],
    url: "https://www.videolan.org/vlc/download-android.html"
  },
  {
    id: "organicmaps",
    name: "Organic Maps",
    developer: "Organic Maps OÜ",
    category: "Navigation",
    categoryKey: "navigation",
    tagline: "Offline maps and navigation, minus the noise.",
    description: "Organic Maps is a privacy-first map app powered by OpenStreetMap. Download a region once and get detailed maps, walking and cycling routes, and turn-by-turn navigation without ads, accounts, or a constant connection.",
    rating: 4.8,
    downloads: "10M+",
    size: "70 MB",
    version: "2026.06",
    license: "Apache 2.0",
    updated: "Jun 2026",
    color1: "#2e7d32",
    color2: "#7bd47f",
    icon: "map",
    featured: false,
    added: 20260609,
    features: ["Fully offline maps", "Turn-by-turn navigation", "OpenStreetMap-powered data", "No ads, tracking, or account"],
    tags: ["Offline maps", "Navigation", "Privacy"],
    url: "https://organicmaps.app/"
  },
  {
    id: "antennapod",
    name: "AntennaPod",
    developer: "AntennaPod e.V.",
    category: "Media",
    categoryKey: "media",
    tagline: "A podcast player built by listeners, not advertisers.",
    description: "AntennaPod is a powerful, open-source podcast manager with no ads and no recommendation algorithm. Subscribe with RSS, choose your playback speed, create queues, and sync across devices with a compatible sync service.",
    rating: 4.7,
    downloads: "3M+",
    size: "20 MB",
    version: "3.8",
    license: "GPLv3",
    updated: "May 2026",
    color1: "#c2185b",
    color2: "#ff6f9c",
    icon: "podcast",
    featured: false,
    added: 20260524,
    features: ["Open RSS podcast subscriptions", "Variable playback speed", "Queues and smart downloads", "No ads or recommendations"],
    tags: ["Podcasts", "RSS", "Offline"],
    url: "https://antennapod.org/"
  },
  {
    id: "element",
    name: "Element",
    developer: "Element Matrix Services",
    category: "Communication",
    categoryKey: "communication",
    tagline: "Secure chat on an open network you can own.",
    description: "Element is a messenger built on Matrix, an open protocol for decentralized communication. Chat one-to-one or in groups, make calls, and choose a server — including one you host yourself. End-to-end encryption is available by default.",
    rating: 4.1,
    downloads: "10M+",
    size: "62 MB",
    version: "1.11",
    license: "Apache 2.0",
    updated: "Jun 2026",
    color1: "#0dbd8b",
    color2: "#58f0c1",
    icon: "chat",
    featured: false,
    added: 20260604,
    features: ["Decentralized Matrix network", "End-to-end encrypted rooms", "Calls and file sharing", "Self-hostable servers"],
    tags: ["Messaging", "Matrix", "Encrypted"],
    url: "https://element.io/download"
  },
  {
    id: "jitsi",
    name: "Jitsi Meet",
    developer: "Jitsi community",
    category: "Communication",
    categoryKey: "communication",
    tagline: "Free video calls with no account and no time limit.",
    description: "Jitsi Meet spins up a video room in seconds. No sign-up, no meeting caps, no forced plugins. Create a room, share the link, and talk. The apps are open source and you can even run your own server.",
    rating: 4.2,
    downloads: "10M+",
    size: "81 MB",
    version: "24.8",
    license: "Apache 2.0",
    updated: "May 2026",
    color1: "#0056d2",
    color2: "#6aa8ff",
    icon: "video",
    featured: false,
    added: 20260512,
    features: ["No account or time limits", "Screen sharing and chat", "End-to-end encryption option", "Self-hostable infrastructure"],
    tags: ["Video calls", "Meetings", "Open source"],
    url: "https://jitsi.org/jitsi-meet/"
  },
  {
    id: "kdeconnect",
    name: "KDE Connect",
    developer: "KDE Community",
    category: "Tools",
    categoryKey: "tools",
    tagline: "Make your phone and computer best friends.",
    description: "KDE Connect links your Android phone to your Linux, Windows, or macOS desktop over your local network. Send files, share the clipboard, control media, see notifications, and use your phone as a remote — all without routing data through a cloud.",
    rating: 4.4,
    downloads: "5M+",
    size: "23 MB",
    version: "1.34",
    license: "GPLv2",
    updated: "Jun 2026",
    color1: "#1d99f3",
    color2: "#6ec8ff",
    icon: "devices",
    featured: false,
    added: 20260601,
    features: ["Local-network file transfer", "Shared clipboard and notifications", "Media remote control", "No cloud account needed"],
    tags: ["Desktop sync", "File sharing", "Local"],
    url: "https://kdeconnect.kde.org/"
  },
  {
    id: "syncthing",
    name: "Syncthing",
    developer: "Syncthing Foundation",
    category: "Tools",
    categoryKey: "tools",
    tagline: "Your files, synced directly between your devices.",
    description: "Syncthing keeps folders in sync across phones, laptops, and servers without a central cloud. Transfers are encrypted and happen directly between your devices. It's a little technical, and completely worth it.",
    rating: 4.5,
    downloads: "1M+",
    size: "18 MB",
    version: "1.29",
    license: "MPL 2.0",
    updated: "May 2026",
    color1: "#0891b2",
    color2: "#67e8f9",
    icon: "sync",
    featured: false,
    added: 20260506,
    features: ["Peer-to-peer encrypted sync", "No central cloud storage", "Works across desktop and mobile", "Open-source and self-owned"],
    tags: ["File sync", "P2P", "Encrypted"],
    url: "https://syncthing.net/downloads/"
  },
  {
    id: "termux",
    name: "Termux",
    developer: "Termux community",
    category: "Tools",
    categoryKey: "tools",
    tagline: "A real Linux terminal in your pocket.",
    description: "Termux is a terminal emulator and Linux environment for Android. Install packages, write scripts, run Python or Node, and carry a surprisingly capable command line with you. No root required for most workflows.",
    rating: 4.5,
    downloads: "10M+",
    size: "112 MB",
    version: "0.119",
    license: "Apache 2.0",
    updated: "Apr 2026",
    color1: "#202a36",
    color2: "#64748b",
    icon: "terminal",
    featured: true,
    added: 20260430,
    features: ["Full Linux terminal environment", "Package manager with many tools", "Python, Node, Git, and more", "No root required for most tasks"],
    tags: ["Terminal", "Linux", "Developer"],
    url: "https://termux.dev/en/"
  },
  {
    id: "wikipedia",
    name: "Wikipedia",
    developer: "Wikimedia Foundation",
    category: "Essentials",
    categoryKey: "essentials",
    tagline: "The world's knowledge, ad-free and offline-friendly.",
    description: "The official Wikipedia app gives you millions of articles in a clean reading experience. Save articles for offline reading, explore topics, and search in dozens of languages — with no ads and no account required.",
    rating: 4.5,
    downloads: "50M+",
    size: "31 MB",
    version: "2.7",
    license: "Apache 2.0",
    updated: "Jun 2026",
    color1: "#2b2d31",
    color2: "#777b84",
    icon: "globe",
    featured: false,
    added: 20260607,
    features: ["Millions of articles", "Save pages for offline reading", "Dozens of languages", "No ads or account needed"],
    tags: ["Knowledge", "Offline", "Ad-free"],
    url: "https://play.google.com/store/apps/details?id=org.wikipedia&hl=en"
  },
  {
    id: "lawnchair",
    name: "Lawnchair",
    developer: "Lawnchair Team",
    category: "Personalization",
    categoryKey: "personalization",
    tagline: "A clean, customisable home screen that stays out of your way.",
    description: "Lawnchair is a lightweight, open-source launcher with the polish of a premium home screen. Tweak the grid, icons, gestures, and search bar; enjoy smooth animations; and keep your setup private.",
    rating: 4.3,
    downloads: "5M+",
    size: "16 MB",
    version: "14",
    license: "GPLv3",
    updated: "Feb 2026",
    color1: "#7c3aed",
    color2: "#c084fc",
    icon: "grid",
    featured: false,
    added: 20260222,
    features: ["Customisable home grid and dock", "Icon packs and gestures", "Smooth, lightweight animations", "No ads or data collection"],
    tags: ["Launcher", "Customisation", "Minimal"],
    url: "https://lawnchair.app/"
  }
];

const DEFAULT_AD = {
  enabled: true,
  duration: 5,
  label: "Sponsored",
  headline: "Your next favorite app is one short break away.",
  body: "This ad keeps freeall free for everyone. No sign-up, no tricks — just good apps.",
  ctaText: "Explore F-Droid",
  ctaUrl: "https://f-droid.org/",
  imageUrl: "",
  accent: "#d7ff64"
};

const state = {
  category: "all",
  query: "",
  sort: "featured",
  adTimer: null,
  adApp: null,
  adUnlocked: false,
  adFocused: null
};

let APPS = FALLBACK_APPS;
let SETTINGS = { siteName: "freeall", ad: { ...DEFAULT_AD } };

const appGrid = document.getElementById("appGrid");
const categoryChips = document.getElementById("categoryChips");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const resultCount = document.getElementById("resultCount");
const emptyState = document.getElementById("emptyState");
const resetFilter = document.getElementById("resetFilter");
const emptyReset = document.getElementById("emptyReset");
const navSearchBtn = document.getElementById("navSearchBtn");
const surpriseBtn = document.getElementById("surpriseBtn");
const modal = document.getElementById("appModal");
const modalContent = document.getElementById("modalContent");
const modalPanel = modal.querySelector(".modal-panel");
const modalClose = modal.querySelector(".modal-close");
const adModal = document.getElementById("adModal");
const adGate = adModal.querySelector(".ad-gate");
const adGateLabel = document.getElementById("adGateLabel");
const adGateTimer = document.getElementById("adGateTimer");
const adGateTitle = document.getElementById("adGateTitle");
const adGateBody = document.getElementById("adGateBody");
const adGateCta = document.getElementById("adGateCta");
const adGateStatus = document.getElementById("adGateStatus");
const adGateProgress = document.getElementById("adGateProgress");
const adGateContinue = document.getElementById("adGateContinue");
const adGateClose = adModal.querySelector(".ad-gate-close");
const heroAppCount = document.getElementById("heroAppCount");
const mockAppCount = document.getElementById("mockAppCount");
const toast = document.getElementById("toast");
const siteHeader = document.getElementById("siteHeader");
const year = document.getElementById("year");

let lastFocused = null;
let toastTimer = null;

/* Helpers ------------------------------------------------------- */

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function iconMarkup(name) {
  return ICONS[name] || ICONS.package;
}

function getApp(id) {
  return APPS.find((app) => app.id === id);
}

function categoryLabel(key) {
  const category = CATEGORIES.find((item) => item.key === key);
  return category ? category.label : "App";
}

function normalizeApps(list) {
  return (Array.isArray(list) ? list : [])
    .filter((app) => app && app.id && app.name)
    .map((app) => ({
      ...app,
      rating: Number.isFinite(Number(app.rating)) ? Number(app.rating) : 4.5,
      added: Number.isFinite(Number(app.added)) ? Number(app.added) : 0,
      featured: Boolean(app.featured),
      features: Array.isArray(app.features) ? app.features : [],
      tags: Array.isArray(app.tags) ? app.tags : [],
      url: typeof app.url === "string" ? app.url : ""
    }));
}

function buildCategories() {
  const seen = new Set();
  const list = [];

  BASE_CATEGORIES.forEach((category) => {
    seen.add(category.key);
    list.push({ ...category });
  });

  APPS.forEach((app) => {
    const key = app.categoryKey || String(app.category || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    if (!key || seen.has(key)) return;
    seen.add(key);
    list.push({ key, label: app.category || key });
  });

  CATEGORIES = list;
}

function updateCounts() {
  const total = APPS.length;
  if (heroAppCount) heroAppCount.textContent = total;
  if (mockAppCount) mockAppCount.textContent = total;
}

function applyCatalog(catalog) {
  if (!catalog || !Array.isArray(catalog.apps)) return false;
  APPS = normalizeApps(catalog.apps);
  SETTINGS = {
    siteName: (catalog.settings && catalog.settings.siteName) || "freeall",
    ad: { ...DEFAULT_AD, ...((catalog.settings && catalog.settings.ad) || {}) }
  };
  SETTINGS.ad.duration = Math.max(1, Math.min(30, Math.round(Number(SETTINGS.ad.duration) || DEFAULT_AD.duration)));
  SETTINGS.ad.enabled = SETTINGS.ad.enabled !== false;

  if (state.category !== "all" && !APPS.some((app) => app.categoryKey === state.category)) {
    state.category = "all";
  }

  buildCategories();
  updateCounts();
  renderCategories();
  render();
  return true;
}

async function loadCatalog() {
  try {
    const response = await fetch("/api/catalog", { cache: "no-store" });
    if (!response.ok) throw new Error(`catalog ${response.status}`);
    const catalog = await response.json();
    if (!applyCatalog(catalog)) throw new Error("invalid catalog");
  } catch {
    // Static hosting or the API is down: keep the bundled catalogue.
    buildCategories();
    updateCounts();
    renderCategories();
    render();
  }
}

function appMatches(app, query) {
  if (!query) return true;
  const haystack = [
    app.name,
    app.developer,
    app.category,
    app.tagline,
    app.description,
    (app.tags || []).join(" "),
    app.license
  ].join(" ").toLowerCase();
  return haystack.includes(query);
}

function filteredApps() {
  const query = state.query.trim().toLowerCase();
  const list = APPS.filter((app) => {
    if (state.category !== "all" && app.categoryKey !== state.category) return false;
    return appMatches(app, query);
  });

  return list.sort((a, b) => {
    if (state.sort === "rating") return b.rating - a.rating || a.name.localeCompare(b.name);
    if (state.sort === "name") return a.name.localeCompare(b.name);
    if (state.sort === "newest") return b.added - a.added;
    return Number(b.featured) - Number(a.featured) || b.rating - a.rating || a.name.localeCompare(b.name);
  });
}

/* Rendering ----------------------------------------------------- */

function renderCategories() {
  categoryChips.innerHTML = CATEGORIES.map((category) => `
    <button class="chip${state.category === category.key ? " is-active" : ""}" type="button" data-category="${category.key}" aria-pressed="${state.category === category.key}">
      ${escapeHtml(category.label)}
    </button>
  `).join("");
}

function renderApps() {
  const list = filteredApps();
  resultCount.textContent = `${list.length} ${list.length === 1 ? "app" : "apps"}`;

  emptyState.hidden = list.length !== 0;
  appGrid.hidden = list.length === 0;

  appGrid.innerHTML = list.map((app, index) => `
    <article class="app-card" data-app="${escapeHtml(app.id)}" style="--c1:${escapeHtml(app.color1 || "#1e88e5")};--c2:${escapeHtml(app.color2 || "#5bb8ff")};animation-delay:${Math.min(index * 38, 300)}ms" aria-labelledby="app-name-${escapeHtml(app.id)}">
      <div class="app-card-top">
        <span class="app-icon">${iconMarkup(app.icon)}</span>
        <span class="app-category">${escapeHtml(app.category || "App")}</span>
      </div>
      <div class="app-title-row">
        <h3 id="app-name-${escapeHtml(app.id)}">${escapeHtml(app.name)}</h3>
        <span class="rating">${ICONS.star}${escapeHtml(app.rating)}</span>
      </div>
      <p class="developer">by ${escapeHtml(app.developer || "Independent developer")}</p>
      <p class="app-tagline">${escapeHtml(app.tagline || "")}</p>
      <div class="app-tags">
        ${app.tags.slice(0, 2).map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}
        <span>${escapeHtml(app.license || "Free")}</span>
      </div>
      <div class="app-card-footer">
        <span class="app-meta">
          <span>${escapeHtml(app.size || "—")}</span>
          <span class="meta-dot" aria-hidden="true"></span>
          <span>${escapeHtml(app.downloads || "—")}</span>
        </span>
        <button class="card-download" type="button" data-app="${escapeHtml(app.id)}" aria-label="View ${escapeHtml(app.name)} download details">
          Get app ${ICONS.arrow}
        </button>
      </div>
    </article>
  `).join("");
}

function render() {
  renderApps();
}

/* Modal --------------------------------------------------------- */

function openModal(id) {
  const app = getApp(id);
  if (!app) return;

  lastFocused = document.activeElement;

  modalContent.innerHTML = `
    <div class="modal-hero" style="--c1:${app.color1};--c2:${app.color2}">
      <div class="modal-app-head">
        <span class="app-icon">${iconMarkup(app.icon)}</span>
        <div>
          <span class="modal-category">${app.category} · ${app.license}</span>
          <h2 class="modal-title" id="modalTitle">${escapeHtml(app.name)}</h2>
          <p class="modal-developer">by ${escapeHtml(app.developer)}</p>
        </div>
      </div>
      <div class="modal-stats">
        <div class="modal-stat"><span>Rating</span><strong>${app.rating} / 5</strong></div>
        <div class="modal-stat"><span>Downloads</span><strong>${app.downloads}</strong></div>
        <div class="modal-stat"><span>Size</span><strong>${app.size}</strong></div>
        <div class="modal-stat"><span>Updated</span><strong>${app.updated}</strong></div>
      </div>
    </div>
    <div class="modal-body">
      <h3>About this app</h3>
      <p class="modal-description">${escapeHtml(app.description)}</p>

      <div class="modal-features">
        ${app.features.map((feature) => `<span class="modal-feature">${ICONS.check}${escapeHtml(feature)}</span>`).join("")}
      </div>

      <div class="modal-tags">
        ${app.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}
        <span>v${escapeHtml(app.version)}</span>
      </div>

      <div class="modal-preview-row" aria-hidden="true">
        <div class="mini-screen"><span class="mini-art"></span></div>
        <div class="mini-screen"><span class="mini-art"></span></div>
        <div class="mini-screen"><span class="mini-art"></span></div>
      </div>

      <div class="modal-footer">
        <a class="btn btn-primary external-download" href="${escapeHtml(app.url)}" target="_blank" rel="noopener noreferrer" data-app-id="${escapeHtml(app.id)}" data-app-name="${escapeHtml(app.name)}">
          ${ICONS.download} Download from official site ${ICONS.external}
        </a>
        <span class="modal-note">${ICONS.shield}<span>Official source only.<br>We don't host APK files.</span></span>
      </div>
    </div>
  `;

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("is-locked");
  window.setTimeout(() => modalClose.focus({ preventScroll: true }), 80);
}

function closeModal() {
  if (!modal.classList.contains("is-open")) return;

  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  if (!adModal.classList.contains("is-open")) document.body.classList.remove("is-locked");

  if (lastFocused && typeof lastFocused.focus === "function") {
    lastFocused.focus({ preventScroll: true });
  }
}

function trapFocus(event) {
  if (event.key !== "Tab" || !modal.classList.contains("is-open")) return;

  const focusable = modalPanel.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, summary, [tabindex]:not([tabindex="-1"])');
  if (!focusable.length) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

/* Ad gate ------------------------------------------------------- */

function currentAd() {
  return { ...DEFAULT_AD, ...(SETTINGS.ad || {}) };
}

function openExternal(app) {
  const win = window.open(app.url, "_blank", "noopener,noreferrer");
  if (!win) window.location.href = app.url;
  showToast(`Opening ${app.name}'s official page…`);
}

function renderAdCreative(ad) {
  adGate.style.setProperty("--ad-accent", ad.accent || DEFAULT_AD.accent);
  adGateLabel.textContent = ad.label || DEFAULT_AD.label;
  adGateTitle.textContent = ad.headline || DEFAULT_AD.headline;
  adGateBody.textContent = ad.body || DEFAULT_AD.body;
  adGateCta.innerHTML = `${escapeHtml(ad.ctaText || DEFAULT_AD.ctaText)} <span aria-hidden="true">↗</span>`;
  adGateCta.href = ad.ctaUrl || DEFAULT_AD.ctaUrl;
  adGateCta.hidden = !ad.ctaUrl;

  const creative = document.getElementById("adGateCreative");
  if (ad.imageUrl) {
    creative.style.backgroundImage = `linear-gradient(115deg, rgba(7,8,10,.9), rgba(7,8,10,.35)), url("${ad.imageUrl.replace(/"/g, "%22")}")`;
    creative.style.backgroundSize = "cover";
    creative.style.backgroundPosition = "center";
    creative.classList.add("has-image");
  } else {
    creative.style.backgroundImage = "";
    creative.style.backgroundSize = "";
    creative.style.backgroundPosition = "";
    creative.classList.remove("has-image");
  }
}

function startAdCountdown(ad) {
  const duration = Math.max(1, Number(ad.duration) || DEFAULT_AD.duration);
  const startedAt = Date.now();

  adGateProgress.style.width = "0%";
  adGateTimer.textContent = `${duration}s`;
  adGateStatus.innerHTML = `Your download unlocks in <strong>${duration}s</strong>`;

  const tick = () => {
    const elapsed = (Date.now() - startedAt) / 1000;
    const remaining = Math.max(0, duration - elapsed);
    const percent = Math.min(100, (elapsed / duration) * 100);
    const seconds = Math.ceil(remaining);

    adGateProgress.style.width = `${percent}%`;
    adGateTimer.textContent = remaining > 0 ? `${seconds}s` : "Ready";

    if (remaining <= 0) {
      window.clearInterval(state.adTimer);
      state.adTimer = null;
      unlockAdGate();
      return;
    }

    adGateStatus.innerHTML = `Your download unlocks in <strong>${seconds}s</strong>`;
  };

  tick();
  state.adTimer = window.setInterval(tick, 120);
}

function unlockAdGate() {
  state.adUnlocked = true;
  adGate.classList.add("is-unlocked");
  adGateTimer.textContent = "Ready";
  adGateProgress.style.width = "100%";
  adGateStatus.innerHTML = "Download unlocked · <strong>Ready</strong>";
  adGateContinue.disabled = false;
  adGateContinue.innerHTML = `
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 3v9M6.5 8.5 10 12l3.5-3.5M4 14v2.5h12V14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <span>Download now</span>
  `;
  adGateContinue.focus({ preventScroll: true });
}

function showAdGate(app) {
  if (!app || !app.url) {
    showToast("This app has no download link yet.");
    return;
  }

  const ad = currentAd();
  if (!ad.enabled) {
    openExternal(app);
    return;
  }

  state.adFocused = document.activeElement;
  state.adApp = app;
  state.adUnlocked = false;
  window.clearInterval(state.adTimer);
  state.adTimer = null;

  adGate.classList.remove("is-unlocked");
  adGateContinue.disabled = true;
  adGateContinue.innerHTML = `
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="5" y="9" width="10" height="8" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M7.5 9V6.8a2.5 2.5 0 0 1 5 0V9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
    <span>Download locked</span>
  `;

  renderAdCreative(ad);
  adModal.classList.add("is-open");
  adModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("is-locked");
  window.setTimeout(() => adGateClose.focus({ preventScroll: true }), 80);
  startAdCountdown(ad);
}

function closeAdGate() {
  if (!adModal.classList.contains("is-open")) return;
  window.clearInterval(state.adTimer);
  state.adTimer = null;
  adModal.classList.remove("is-open");
  adModal.setAttribute("aria-hidden", "true");
  if (!modal.classList.contains("is-open")) document.body.classList.remove("is-locked");
  state.adApp = null;
  state.adUnlocked = false;
  adGate.classList.remove("is-unlocked");

  if (state.adFocused && typeof state.adFocused.focus === "function") {
    state.adFocused.focus({ preventScroll: true });
  }
}

function continueToDownload() {
  if (!state.adUnlocked || !state.adApp) return;
  const app = state.adApp;
  closeAdGate();
  closeModal();
  openExternal(app);
}

function trapAdFocus(event) {
  if (event.key !== "Tab" || !adModal.classList.contains("is-open")) return;

  const focusable = adGate.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
  if (!focusable.length) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

/* Toast --------------------------------------------------------- */

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2800);
}

/* Filtering ----------------------------------------------------- */

function applyFilters() {
  render();
}

function resetAllFilters() {
  state.category = "all";
  state.query = "";
  state.sort = "featured";
  searchInput.value = "";
  sortSelect.value = "featured";
  renderCategories();
  render();
}

function focusSearch() {
  document.getElementById("apps").scrollIntoView({ behavior: "smooth", block: "start" });
  window.setTimeout(() => searchInput.focus({ preventScroll: true }), 360);
}

/* Events -------------------------------------------------------- */

categoryChips.addEventListener("click", (event) => {
  const chip = event.target.closest("[data-category]");
  if (!chip) return;
  state.category = chip.dataset.category;
  renderCategories();
  render();
});

searchInput.addEventListener("input", (event) => {
  state.query = event.target.value;
  render();
});

sortSelect.addEventListener("change", (event) => {
  state.sort = event.target.value;
  render();
});

resetFilter.addEventListener("click", resetAllFilters);
emptyReset.addEventListener("click", resetAllFilters);

appGrid.addEventListener("click", (event) => {
  const target = event.target.closest("[data-app]");
  if (!target) return;
  openModal(target.dataset.app);
});

appGrid.addEventListener("pointermove", (event) => {
  const card = event.target.closest(".app-card");
  if (!card) return;
  const rect = card.getBoundingClientRect();
  card.style.setProperty("--mx", `${Math.round(event.clientX - rect.left)}px`);
  card.style.setProperty("--my", `${Math.round(event.clientY - rect.top)}px`);
});

modal.addEventListener("click", (event) => {
  if (event.target.closest("[data-close-modal]")) {
    closeModal();
    return;
  }

  const download = event.target.closest(".external-download");
  if (download) {
    event.preventDefault();
    const app = getApp(download.dataset.appId) || {
      name: download.dataset.appName || "this app",
      url: download.href
    };
    showAdGate(app);
  }
});

document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-download-id]");
  if (!trigger) return;
  event.preventDefault();
  const app = getApp(trigger.dataset.downloadId) || {
    name: "this app",
    url: trigger.href
  };
  showAdGate(app);
});

adModal.addEventListener("click", (event) => {
  if (event.target.closest("[data-close-ad]")) {
    closeAdGate();
  }
});

adGateContinue.addEventListener("click", continueToDownload);
adGate.addEventListener("keydown", trapAdFocus);

modalPanel.addEventListener("keydown", trapFocus);

document.addEventListener("keydown", (event) => {
  const tag = document.activeElement ? document.activeElement.tagName : "";
  const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

  if (event.key === "Escape") {
    if (adModal.classList.contains("is-open")) {
      closeAdGate();
      return;
    }
    closeModal();
    return;
  }

  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    focusSearch();
    return;
  }

  if (event.key === "/" && !typing && !modal.classList.contains("is-open") && !adModal.classList.contains("is-open")) {
    event.preventDefault();
    focusSearch();
  }
});

navSearchBtn.addEventListener("click", focusSearch);

surpriseBtn.addEventListener("click", () => {
  if (!APPS.length) {
    showToast("No apps in the catalogue yet.");
    return;
  }
  const app = APPS[Math.floor(Math.random() * APPS.length)];
  openModal(app.id);
});

window.addEventListener("scroll", () => {
  siteHeader.classList.toggle("is-scrolled", window.scrollY > 12);
}, { passive: true });

/* Reveal on scroll ---------------------------------------------- */

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries, instance) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      instance.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -5% 0px" });

  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index * 22, 220)}ms`;
    observer.observe(item);
  });
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

/* Boot ---------------------------------------------------------- */

year.textContent = new Date().getFullYear();
buildCategories();
renderCategories();
render();
loadCatalog();
