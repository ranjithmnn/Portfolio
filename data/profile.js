/**
 * ============================================================================
 * PROFILE, SOCIAL LINKS & ASSET CONFIGURATION
 * ============================================================================
 * Update SOCIAL_LINKS and PROFILE below to keep links, contact details, and
 * portrait images synchronized across the entire portfolio automatically.
 */

const SOCIAL_LINKS = Object.freeze({
  github: {
    label: 'GitHub',
    handle: 'Explore repositories & open-source work',
    url: 'https://github.com/ranjithmnn',
    icon: './assets/logos/GitHub.svg',
    invertOnDark: true,
    opticalScale: 1.0,
  },
  linkedin: {
    label: 'LinkedIn',
    handle: 'Connect for roles, consulting & architecture',
    url: 'https://www.linkedin.com/in/ranjithmnn/',
    icon: 'inline:linkedin',
    invertOnDark: false,
    opticalScale: 0.94,
  },
  x: {
    label: 'X (Twitter)',
    handle: 'Mobile dev insights & build logs',
    url: 'https://x.com/ranjithmnn',
    icon: './assets/logos/x.svg',
    invertOnDark: false,
    invertOnLight: true,
    opticalScale: 0.84,
  },
});

/**
 * Core Developer Profile & Portrait Config
 * Swap `portrait` to `.png` or `.webp` in one place whenever you update your photo.
 */
const PROFILE = Object.freeze({
  name: 'Ranjith Menon',
  monogram: 'RM',
  role: 'Senior Flutter & Native iOS Developer',
  shortRole: 'Flutter & Native iOS Developer',
  availability: 'Available for Mobile Projects & Consulting',
  location: 'Remote Worldwide',
  experienceYears: '3+',
  // Supports ./assets/ranjith.jpg, .png, or .webp — change in this single line:
  portrait: './assets/ranjith.jpg',
  portraitAlt: 'Portrait of Ranjith Menon, Senior Flutter and Native iOS Developer',
  // Replace with your preferred contact email:
  email: 'ranjithmenondec@gmail.com',
  responseTime: 'Typically responds within 24 hours',
  copyrightYear: 2026,
});

/**
 * Clean inline LinkedIn SVG icon (matches the exact normalized container
 * dimensions of GitHub.svg and x.svg: 20x20 in nav/footer, 24x24 in buttons).
 */
const INLINE_ICONS = Object.freeze({
  linkedin: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>`,
});

/**
 * Master Logo Registry
 * Maps exact local asset paths (preserving exact casing), dark-mode treatment,
 * and per-logo optical scaling so every icon appears visually balanced inside
 * uniform square frames (20px, 24px, 44px).
 */
const LOGO_REGISTRY = Object.freeze({
  // 1. Frameworks & Languages
  flutter: {
    id: 'flutter',
    name: 'Flutter',
    src: './assets/logos/flutter.svg',
    group: 'frameworks',
    groupLabel: 'Frameworks & Languages',
    role: 'Cross-Platform UI Toolkit',
    accent: '#38BDF8',
    opticalScale: 0.94,
    invertOnDark: false,
  },
  dart: {
    id: 'dart',
    name: 'Dart',
    src: './assets/logos/dart.svg',
    group: 'frameworks',
    groupLabel: 'Frameworks & Languages',
    role: 'Sound Null-Safe Language',
    summary: 'Isolate-driven concurrency, type-safe state machines, and AOT-compiled native performance.',
    accent: '#29B6F6',
    opticalScale: 0.94,
    invertOnDark: false,
  },
  swift: {
    id: 'swift',
    name: 'Swift',
    src: './assets/logos/swift.svg',
    group: 'frameworks',
    groupLabel: 'Frameworks & Languages',
    role: 'Native iOS Language',
    summary: 'SwiftUI, UIKit, Swift Concurrency (async/await), CoreLocation, and custom Flutter platform channels.',
    accent: '#FB923C',
    opticalScale: 0.88,
    invertOnDark: false,
  },
  // ios: {
  //   id: 'ios',
  //   name: 'iOS',
  //   src: './assets/logos/ios.svg',
  //   group: 'frameworks',
  //   groupLabel: 'Frameworks & Languages',
  //   role: 'Apple Mobile Platform',
  //   summary: 'Deep iOS integration including PushKit, Keychain security, Apple Pay, Background Modes, and HIG polish.',
  //   accent: '#E2E8F0',
  //   opticalScale: 1.12,
  //   invertOnDark: true,
  // },
  // kotlin: {
  //   id: 'kotlin',
  //   name: 'Kotlin',
  //   src: './assets/logos/kotlin.svg',
  //   group: 'frameworks',
  //   groupLabel: 'Frameworks & Languages',
  //   role: 'Native Android Language',
  //   summary: 'Coroutines, foreground services, native POS hardware SDK bridges, and modern Jetpack architecture.',
  //   accent: '#A855F7',
  //   opticalScale: 0.84,
  //   invertOnDark: false,
  // },
  // android: {
  //   id: 'android',
  //   name: 'Android',
  //   src: './assets/logos/android.svg',
  //   group: 'frameworks',
  //   groupLabel: 'Frameworks & Languages',
  //   role: 'Android Ecosystem & Devices',
  //   summary: 'Consumer phones to rugged POS terminals, thermal printers, Bluetooth scanners, and Play Integrity.',
  //   accent: '#34D399',
  //   opticalScale: 1.08,
  //   invertOnDark: false,
  // },

  // 2. IDEs & AI Development Tools
  xcode: {
    id: 'xcode',
    name: 'Xcode',
    src: './assets/logos/Xcode.svg',
    group: 'tools',
    groupLabel: 'IDEs & AI Development Tools',
    role: 'Apple IDE & Instruments',
    summary: 'Instruments profiling, memory graph debugging, signing/provisioning, and TestFlight release pipelines.',
    accent: '#38BDF8',
    opticalScale: 1.04,
    invertOnDark: false,
  },
  androidStudio: {
    id: 'androidStudio',
    name: 'Android Studio',
    src: './assets/logos/android-Studio.svg',
    group: 'tools',
    groupLabel: 'IDEs & AI Development Tools',
    role: 'Android & Flutter IDE',
    summary: 'CPU/Memory profilers, Gradle build tuning, layout inspection, and multi-flavor release management.',
    accent: '#3DDC84',
    opticalScale: 1.02,
    invertOnDark: false,
  },
  googleAntigravity: {
    id: 'googleAntigravity',
    name: 'Google Antigravity',
    src: './assets/logos/google-antigravity.svg',
    group: 'tools',
    groupLabel: 'IDEs & AI Development Tools',
    role: 'Agentic AI Dev Environment',
    summary: 'AI-accelerated architecture refactoring, automated test scaffolding, and high-velocity mobile delivery.',
    accent: '#60A5FA',
    opticalScale: 0.98,
    invertOnDark: false,
  },

  // 3. Backend & Cloud Services
  firebase: {
    id: 'firebase',
    name: 'Firebase',
    src: './assets/logos/firebase.svg',
    group: 'backend',
    groupLabel: 'Backend & Cloud Services',
    role: 'Real-Time Mobile Cloud',
    summary: 'Firestore/RTDB live sync, Cloud Functions, FCM push orchestration, Crashlytics, and Remote Config.',
    accent: '#FFA726',
    opticalScale: 1.0,
    invertOnDark: false,
  },
  supabase: {
    id: 'supabase',
    name: 'Supabase',
    src: './assets/logos/supabase.svg',
    group: 'backend',
    groupLabel: 'Backend & Cloud Services',
    role: 'Postgres & Realtime Backend',
    summary: 'Row-Level Security, Postgres edge functions, realtime subscriptions, and scalable auth flows.',
    accent: '#3ECF8E',
    opticalScale: 0.96,
    invertOnDark: false,
  },

  // 4. App Stores
  appStore: {
    id: 'appStore',
    name: 'Apple App Store',
    src: './assets/logos/app-store.svg',
    group: 'stores',
    groupLabel: 'App Stores',
    role: 'iOS Production Distribution',
    summary: 'App Store Connect compliance, TestFlight betas, privacy manifests, and zero-rejection release automation.',
    accent: '#38BDF8',
    opticalScale: 0.88,
    invertOnDark: false,
  },
  googlePlay: {
    id: 'googlePlay',
    name: 'Google Play Store',
    src: './assets/logos/google-play.svg',
    group: 'stores',
    groupLabel: 'App Stores',
    role: 'Android Production Distribution',
    summary: 'Staged production rollouts, Android App Bundles, Play Console vitals, and crash-free optimization.',
    accent: '#34D399',
    opticalScale: 0.92,
    invertOnDark: false,
  },
});

/**
 * Classified Tech Stack Groups (exact 4 groups specified for the showcase)
 */
const TECH_STACK_GROUPS = Object.freeze([
  {
    id: 'frameworks',
    title: 'Frameworks & Languages',
    items: ['flutter', 'dart', 'swift', 'ios', 'kotlin', 'android'],
  },
  {
    id: 'tools',
    title: 'IDEs & AI Tools',
    items: ['xcode', 'androidStudio', 'googleAntigravity'],
  },
  {
    id: 'backend',
    title: 'Backend & Cloud',
    items: ['firebase', 'supabase'],
  },
  {
    id: 'stores',
    title: 'App Stores',
    items: ['appStore', 'googlePlay'],
  },
]);

/**
 * Orbiting / Floating Hero Tech Badges (equal normalized sizes)
 */
const HERO_TECH_BADGES = Object.freeze(['flutter', 'dart', 'swift', 'kotlin']);
