/**
 * ============================================================================
 * FEATURED PROJECTS DATA (NO BACKEND / NO DATABASE)
 * ============================================================================
 * Add new shipped apps simply by appending an object to the `PROJECTS` array.
 * Every card, filter pill match, tech stack badge, dual store button, and
 * slide-over case study drawer renders automatically from this array.
 *
 * AVAILABLE CATEGORIES:
 * - 'Fintech & Banking'
 * - 'Location & Fleet'
 * - 'POS & Retail'
 * - 'E-Commerce'
 * - 'Native iOS & Android'
 *
 * AVAILABLE TECH STACK ICON KEYS (mapped automatically to ./assets/logos/):
 * - 'flutter'           -> ./assets/logos/flutter.svg
 * - 'dart'              -> ./assets/logos/dart.svg
 * - 'swift'             -> ./assets/logos/swift.svg
 * - 'ios'               -> ./assets/logos/ios.svg
 * - 'kotlin'            -> ./assets/logos/kotlin.svg
 * - 'android'           -> ./assets/logos/android.svg
 * - 'xcode'             -> ./assets/logos/Xcode.svg
 * - 'androidStudio'     -> ./assets/logos/android-Studio.svg
 * - 'googleAntigravity' -> ./assets/logos/google-antigravity.svg
 * - 'firebase'          -> ./assets/logos/firebase.svg
 * - 'supabase'          -> ./assets/logos/supabase.svg
 *
 * STORE & WEBSITE URL BEHAVIOR:
 * - Set `appStoreUrl` / `playStoreUrl` to real URLs (https://...) for live
 *   external store navigation (`target="_blank" rel="noopener noreferrer"`).
 * - App artwork (icon & drawer screenshots) is automatically fetched live
 *   from `appStoreUrl` (or `websiteUrl` favicon) when reachable—if nothing can
 *   be fetched, no image slot is rendered.
 * - Mark up to 3 core apps with `featured: true` to show them upfront in "All"
 *   view; remaining apps expand on click or via category filters.
 */

const UPFRONT_PROJECTS_LIMIT = 3;

const PROJECT_CATEGORIES = Object.freeze([
  'All',
  'Fintech & Banking',
  'Location & Fleet',
  'POS & Retail',
  'E-Commerce',
  'Sports & Entertainment',
]);

/**
 * Domain archive metadata shown when filtering to a category that has not yet
 * been populated with a public case study object in `PROJECTS`.
 */
const CATEGORY_NDA_CONTEXT = Object.freeze({
  'Fintech & Banking': {
    headline: 'Production Banking & Fintech Builds',
    stack: ['flutter', 'dart', 'firebase'],
  },
  'POS & Retail': {
    headline: 'Hardware-Integrated POS & Retail Systems',
    summary:
      'Engineered offline-first point-of-sale software with ESC/POS thermal receipt printing, Bluetooth barcode scanners, and EMV payment terminal SDKs on Android & iOS.',
    stack: ['flutter', 'dart', 'android', 'supabase'],
  },
  'E-Commerce': {
    headline: 'High-Conversion Mobile Commerce Apps',
    summary:
      'Delivered sub-second product browsing, instant checkout flows, and 60fps animated storefronts engineered for retention and recurring mobile revenue.',
    stack: ['flutter', 'dart', 'supabase', 'firebase'],
  },
  'Native iOS & Android': {
    headline: 'Native Swift & Kotlin Production Modules',
    summary:
      'Shipped pure native Swift/SwiftUI and Kotlin applications plus custom MethodChannel bridges for background telemetry, biometrics, and hardware peripherals.',
    stack: ['swift', 'ios', 'kotlin', 'android'],
  },
});

const PROJECTS = [
  {
    id: 'shopperies',
    featured: true,
    title: 'Shoperies',
    subtitle: 'Online Indian Grocery & Fresh Delivery Platform',
    category: 'E-Commerce',
    platform: 'iOS & Android',
    impactMetric: '50,000+ Customers · Same-Day & Scheduled Basket Delivery',
    year: '2025',
    role: 'Mobile Engineer',
    websiteUrl: 'https://www.shoperies.com/',
    description:
      'Online Indian grocery shopping platform offering fresh produce, staples, snacks, and everyday essentials with same-day delivery, scheduled My Basket subscriptions, and curbside pickup across iOS, Android, and web.',
    techStack: ['flutter', 'dart', 'firebase'],
    appStoreUrl: 'https://apps.apple.com/in/app/shoperies/id1498151557',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.shoperies.app',
    isDemo: false,
    metrics: [
      { label: 'Customer Base', value: '50,000+' },
      { label: 'Delivery Modes', value: 'Same-Day & Pickup' },
      { label: 'Repeat Ordering', value: 'My Basket' },
      { label: 'Platform Reach', value: 'iOS, Android & Web' },
    ],
    caseStudy: {
      problem:
        'Shoppers looking for authentic Indian groceries, fresh produce, and recurring household staples needed a fast, reliable mobile shopping experience with flexible delivery/pickup options, saved checkout preferences, and hassle-free recurring baskets.',
      solution:
        'Built and refined mobile shopping workflows across iOS and Android supporting category browsing, search, checkout memory for delivery/address/payment choices, push notifications for order updates and deals, and scheduled My Basket ordering.',
      highlights: [
        'Supports same-day delivery, scheduled next-day/2-day options, and curbside pickup across supported regions.',
        'Includes My Basket recurring essentials ordering so customers can schedule repeat deliveries without monthly subscription fees.',
        'Remembered checkout flow for delivery method, saved addresses, and payment choices plus coupon and deal support.',
        'Push notifications for order updates and promotions with account-level notification controls.',
        'Broad catalog spanning fresh produce, staples, dairy, snacks, ready-to-eat items, and seasonal/festival selections.',
      ],
    },
  },
  {
    id: 'loqqat',
    featured: true,
    title: 'Loqqat',
    subtitle: 'Live School Bus & Child Location Tracker',
    category: 'Location & Fleet',
    platform: 'iOS & Android',
    impactMetric: '58% Faster Live Map Sync · 99.95% Crash-Free',
    year: '2023',
    role: 'Mobile Engineer',
    websiteUrl: 'https://www.loqqat.com/',
    description:
      'Real-time school bus tracking and student safety platform connecting parents, school transport teams, and bus attendants across iOS and Android with live map visibility, proximity alerts, and attendance updates.',
    techStack: ['flutter', 'dart', 'firebase'],
    appStoreUrl: 'https://apps.apple.com/us/app/loqqat/id1459524186',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.loqqat.parent',
    isDemo: false,
    metrics: [
      { label: 'Telemetry Latency', value: '< 1.2s' },
      { label: 'Battery Savings', value: '-42%' },
      { label: 'Load Speed Gain', value: '58% Faster' },
      { label: 'Crash-Free Rate', value: '99.95%' },
    ],
    caseStudy: {
      problem:
        'Parents and school transport teams needed dependable real-time bus visibility, timely stop proximity alerts, and accurate boarding/drop-off updates without manual follow-ups or confusion around delays, stay-backs, and route changes.',
      solution:
        'Built mobile experiences supporting real-time bus tracking, proximity notifications, attendance workflows, and multi-child school management across iOS and Android alongside school transport and attendant workflows.',
      highlights: [
        'Real-time school bus Location tracker on maps so parents and transport teams can monitor trips as they progress.',
        'Proximity notifications when the bus nears a stop plus alerts for boarding, drop-offs, delays, and stay-backs.',
        'Student attendance tracking on boarding/exit—supporting smart card/NFC taps and conductor/attendant workflows.',
        'Multi-child support in the parent app to track kids commuting across different schools in one place.',
        'Transport coordination features including route/trip handling, ad-hoc/stay-back adjustments, and SOS location alerts.',
      ],
    },
  },
  {
    id: 'qrc',
    featured: false,
    title: 'Qatar Racing Club (QRC)',
    subtitle: 'Official Motorsports Events, Ticketing & Fan Experience App',
    category: 'Sports & Entertainment',
    platform: 'iOS & Android',
    impactMetric: 'Real-Time Race Updates · Seamless Event Ticketing',
    year: '2025',
    role: 'Mobile Engineer',
    websiteUrl: 'https://qrc.qa/',
    description:
      'Official mobile platform for Qatar Racing Club connecting motorsport fans, racers, and spectators with live drag racing schedules, event registration, digital ticketing, and real-time race results.',
    techStack: ['flutter', 'dart', 'firebase'],
    appStoreUrl: 'https://apps.apple.com/in/app/qrc-qatar-racing-club/id6447118104',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.qaptive.qrc',
    isDemo: false,
    metrics: [
      { label: 'Event Access', value: 'Digital Pass' },
      { label: 'Schedule Sync', value: 'Live Updates' },
      { label: 'UI Performance', value: '60fps Smooth' },
      { label: 'Platform Reach', value: 'iOS & Android' },
    ],
    caseStudy: {
      problem:
        'Motorsport fans and participants attending Qatar Racing Club events needed a centralized mobile experience to check race calendars, book spectator tickets or racer slots, and stay updated on live track schedules without relying on fragmented web updates.',
      solution:
        'Delivered a cross-platform mobile application providing instant access to upcoming racing championships, event details, digital ticket/registration flows, and push notifications for live track updates.',
      highlights: [
        'Centralized race calendar featuring championship dates, categories, and venue details for Qatar Racing Club.',
        'Streamlined event booking and digital pass access for spectators and participating racers.',
        'Real-time push notifications for schedule changes, race heat announcements, and event highlights.',
        'Media gallery and news feed showcasing drag racing events, drift championships, and club announcements.',
        'Bilingual-ready, high-contrast mobile UI engineered for fast loading on cellular networks at the track.',
      ],
    },
  },
  {
    id: 'qafe',
    featured: false,
    title: 'Qafe',
    subtitle: 'Smart Canteen Management & Cashless POS System',
    category: 'POS & Retail',
    platform: 'iOS, Android & POS Terminal',
    impactMetric: 'Cashless Smart-Card Tap · Multi-Canteen Sync',
    year: '2025',
    role: 'Mobile & POS Engineer',
    websiteUrl: 'https://qaptive.co.in/qafe',
    description:
      'End-to-end canteen management and POS platform for schools and corporate workplaces, enabling cashless smart-card tap ordering, parent/employee meal pre-orders, dietary restriction filtering, and multi-location canteen analytics.',
    techStack: ['flutter', 'dart', 'firebase'],
    appStoreUrl: 'https://apps.apple.com/in/app/qafe/id6466715875',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.qaptive.sunrise_parent_app',
    isDemo: false,
    metrics: [
      { label: 'Checkout Mode', value: 'Smart-Card Tap' },
      { label: 'Payment Options', value: 'Qwallet, Card & Cash' },
      { label: 'Ordering Flow', value: 'Pre-Order & POS' },
      { label: 'Operations', value: 'Multi-Canteen' },
    ],
    caseStudy: {
      problem:
        'School and corporate canteens faced long counter queues during peak meal rushes, manual order-taking errors, food wastage from unpredicted demand, and difficulty enforcing student food allergies or dietary restrictions.',
      solution:
        'Built mobile and POS workflows connecting users, parents, kitchen staff, and multi-canteen admins—supporting rechargeable smart-card/Qwallet tap payments on counter POS devices, time-slotted meal pre-orders, and real-time consumption analytics.',
      highlights: [
        'Counter POS integration where tapping a user’s smart card loads their personalized menu and automatically filters restricted/allergy food items.',
        'Mobile pre-ordering for employees and parents (for school kids) with time-slotted breakfast, lunch, dinner, and special event menus.',
        'Flexible cashless payments supporting rechargeable smart cards, Qwallet, credit/debit cards, Apple Wallet, and cash.',
        'Centralized multi-canteen admin dashboard with item-level consumption analytics, attendance/distribution audits, and waste-reduction insights.',
        'Eliminates manual counter queues and handwritten kitchen slips through direct app-to-kitchen and POS order sync.',
      ],
    },
  },
  {
    id: 'loqqat-ride',
    featured: false,
    title: 'Loqqat Ride',
    subtitle: 'Employee Shuttle Tracking & Seat Reservation Platform',
    category: 'Location & Fleet',
    platform: 'iOS & Android',
    impactMetric: 'Real-Time Fleet ETAs · Advance Seat & Amenity Booking',
    year: '2025',
    role: 'Mobile Engineer',
    websiteUrl: 'https://loqqatride.com/',
    description:
      'Employee shuttle management and real-time transit tracking app helping commuters plan daily workplace rides, view live bus locations and ETAs, reserve seats or special amenities, and stay updated via instant notifications.',
    techStack: ['swift', 'ios', 'kotlin', 'android', 'firebase'],
    appStoreUrl: 'https://apps.apple.com/in/app/loqqat-ride/id1485555155',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.loqqatride.employee',
    isDemo: false,
    metrics: [
      { label: 'Tracking Mode', value: 'Live Fleet ETA' },
      { label: 'Booking Windows', value: '1D / 1W / 1M' },
      { label: 'Extra Amenities', value: 'Wheelchair & Bike' },
      { label: 'Admin Sync', value: 'Smart Card & Web' },
    ],
    caseStudy: {
      problem:
        'Employees commuting to work and corporate transport teams needed predictable shuttle arrival times, advance seat and amenity reservations, and real-time coordination around route assignments, schedule updates, and peak-hour demand.',
      solution:
        'Built mobile commuter workflows across iOS and Android paired with transport admin verification and web fleet management—enabling employee onboarding, route and pickup/drop-off assignment, advance seat/amenity booking and cancellation, live shuttle tracking with ETAs, and instant trip notifications.',
      highlights: [
        'Real-time shuttle tracking on maps with estimated arrival times (ETAs) and instant notifications for trip updates and booking/cancellation changes.',
        'Flexible advance reservations for 1-day, 1-week, or 1-month windows, with cancellation before trips begin and support for non-reserved staff when seats are available.',
        'Amenity reservations alongside seat booking, including wheelchair space and bike rack reservations based on shuttle availability.',
        'Employee sign-up using phone number, company email, and location details with transport admin verification, route assignment, pickup/drop-off updates, and smart card support.',
        'Commuter safety support through live trip visibility that can also help family or friends track transit during late or night shifts.',
      ],
    },
  },
  {
    id: 'kaaspay',
    featured: true,
    title: 'KaasPay',
    subtitle: 'B2B Credit Card Payments, Vendor Payouts & GST Invoicing App',
    category: 'Fintech & Banking',
    platform: 'iOS & Android',
    impactMetric: 'Instant / T+1 / T+2 Settlements · Automated GST Invoices',
    year: '2026',
    role: 'Mobile Engineer',
    websiteUrl: 'https://kaaspay.in/',
    description:
      'Fintech payment platform enabling MSMEs, traders, and businesses to pay vendors, rent, GST, and utility bills via credit card directly into any bank account in India—with flexible settlement speeds, bank-account verification, and automated GST invoices.',
    techStack: ['flutter', 'dart', 'firebase'],
    appStoreUrl: 'https://apps.apple.com/in/app/kaaspay-pay-via-credit-card/id6746633525',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=in.kaaspay.app',
    isDemo: false,
    metrics: [
      { label: 'Settlement Tiers', value: 'Instant, T+1 & T+2' },
      { label: 'Credit Window', value: 'Up to 45–50 Days' },
      { label: 'Compliance', value: 'Auto GST Invoices' },
      { label: 'Card Networks', value: 'Visa, MC & RuPay' },
    ],
    caseStudy: {
      problem:
        'Small businesses, shop owners, and freelancers needed a way to preserve working capital by paying suppliers, rent, and business bills via credit card—even when recipients only accept direct bank transfers—while maintaining transparent fees, UTR tracking, and GST compliance.',
      solution:
        'Built cross-platform iOS and Android fintech workflows featuring KYC onboarding (PAN and DigiLocker Aadhaar verification), real-time payee bank account name verification, multi-tier settlement selection (Instant, T+1, T+2), secure gateway card checkout, and automated GST tax invoice generation.',
      highlights: [
        'Direct credit-card-to-bank payouts supporting Visa, Mastercard, and RuPay cards without requiring recipients to install the app.',
        'Flexible settlement speed selector (Instant, T+1, or lower-fee T+2) displaying exact payout arrival time and full fee + GST breakdown upfront.',
        'Bank-grade security with OTP authentication, biometric app lock, DigiLocker Aadhaar/PAN KYC verification, and pre-transfer payee account holder name checks.',
        'End-to-end payment lifecycle tracking with bank UTR references, status filters, and downloadable GST invoices for input tax credit.',
        'Built-in WhatsApp referral system awarding fee-discount reward points when invited businesses complete qualifying transactions.',
      ],
    },
  },
  {
    id: 'private',
    title: 'Private Projects',
    subtitle: 'Mobile and desktop apps which handle country to country remittance and forex.',
    category: 'Fintech & Banking',
    platform: 'iOS & Android',
    year: '2026',
    role: 'Mobile Engineer',
    thumbnail: '',
    previewPreset: 'private',
    techStack: ['flutter', 'dart', 'firebase'],
  },

  /* ==========================================================================
   * COPY-PASTE TEMPLATES TO ADD THE REST OF YOUR 10+ SHIPPED APPS
   * ==========================================================================
   * Uncomment any object below and fill in your real app details, websiteUrl,
   * and live App Store / Google Play URLs. Artwork fetches automatically from
   * the store/website URL when available. Cards and filters update instantly!
   *
   * --- TEMPLATE 1: FINTECH & BANKING ---
   * {
   *   id: 'novapay-banking',
   *   title: 'NovaPay Mobile Banking',
   *   subtitle: 'Digital Wallet & Instant Transfers',
   *   category: 'Fintech & Banking',
   *   platform: 'iOS & Android',
   *   impactMetric: '60% Faster Startup · $100K+ MRR Scale',
   *   year: '2025',
   *   role: 'Senior Flutter & iOS Developer',
   *   featured: false,
   *   websiteUrl: 'https://your-app-website.com/',
   *   description:
   *     'Biometric-secured mobile banking app with instant P2P transfers, virtual card controls, and real-time transaction analytics.',
   *   techStack: ['flutter', 'dart', 'swift', 'firebase'],
   *   appStoreUrl: 'https://apps.apple.com/app/idYOUR_APP_ID',
   *   playStoreUrl: 'https://play.google.com/store/apps/details?id=com.your.app',
   *   isDemo: false,
   *   metrics: [
   *     { label: 'Cold Start', value: '-60%' },
   *     { label: 'App Store Rating', value: '4.9 ★' },
   *     { label: 'Revenue Impact', value: '$100K+ MRR' },
   *     { label: 'Crash-Free', value: '99.98%' },
   *   ],
   *   caseStudy: {
   *     problem: 'Describe the user or business challenge...',
   *     solution: 'Describe the Flutter / Native architecture and backend...',
   *     highlights: [
   *       'Key achievement 1...',
   *       'Key achievement 2...',
   *       'Key achievement 3...',
   *     ],
   *   },
   * },
   *
   * --- TEMPLATE 2: POS & RETAIL ---
   * {
   *   id: 'swiftpos-terminal',
   *   title: 'QuickTap POS',
   *   subtitle: 'Offline-First Retail POS & Hardware Suite',
   *   category: 'POS & Retail',
   *   platform: 'Android POS & iPadOS',
   *   impactMetric: 'Zero-Downtime Offline Sync · < 200ms Print',
   *   year: '2024',
   *   role: 'Mobile Systems Architect',
   *   featured: false,
   *   websiteUrl: 'https://your-pos-website.com/',
   *   description:
   *     'Point-of-sale software engineered for high-volume retail counters with Bluetooth thermal receipt printing, barcode scanners, and EMV card readers.',
   *   techStack: ['flutter', 'kotlin', 'android', 'supabase'],
   *   appStoreUrl: 'https://apps.apple.com/app/idYOUR_APP_ID',
   *   playStoreUrl: 'https://play.google.com/store/apps/details?id=com.your.pos',
   *   isDemo: false,
   *   metrics: [
   *     { label: 'Receipt Print', value: '< 200ms' },
   *     { label: 'Offline Queue', value: '100% Sync' },
   *     { label: 'Daily Orders', value: '25K+' },
   *     { label: 'Hardware SDKs', value: '6+ Vendors' },
   *   ],
   *   caseStudy: {
   *     problem: 'Describe the hardware & checkout bottleneck...',
   *     solution: 'Describe native Kotlin/Swift bridges + offline sync engine...',
   *     highlights: [
   *       'ESC/POS Bluetooth & USB thermal printer driver bridge...',
   *       'Conflict-free offline transaction queue with Supabase sync...',
   *     ],
   *   },
   * },
   *
   * --- TEMPLATE 3: E-COMMERCE ---
   * {
   *   id: 'velvet-commerce',
   *   title: 'Velvet Market',
   *   subtitle: 'High-Conversion Omnichannel Storefront',
   *   category: 'E-Commerce',
   *   platform: 'iOS & Android',
   *   impactMetric: '+38% Checkout Conversion · 120fps Feed',
   *   year: '2024',
   *   role: 'Lead Flutter Developer',
   *   featured: false,
   *   websiteUrl: 'https://your-shop-website.com/',
   *   description:
   *     'Ultra-responsive mobile shopping experience with instant search, Apple Pay / Google Pay one-tap checkout, and real-time order tracking.',
   *   techStack: ['flutter', 'dart', 'supabase', 'firebase'],
   *   appStoreUrl: 'https://apps.apple.com/app/idYOUR_APP_ID',
   *   playStoreUrl: 'https://play.google.com/store/apps/details?id=com.your.shop',
   *   isDemo: false,
   *   metrics: [
   *     { label: 'Checkout Speed', value: '54% Faster' },
   *     { label: 'Conversion Lift', value: '+38%' },
   *     { label: 'Frame Rate', value: '60/120fps' },
   *     { label: 'Active Shoppers', value: '50K+' },
   *   ],
   *   caseStudy: {
   *     problem: 'Describe the slow legacy storefront issue...',
   *     solution: 'Describe image caching, pre-fetching & native pay sheets...',
   *     highlights: [
   *       'Optimistic cart state and native Apple Pay / Google Pay integration...',
   *     ],
   *   },
   * },
   *
   * --- TEMPLATE 4: NATIVE iOS & ANDROID ---
   * {
   *   id: 'pulse-native-ios',
   *   title: 'PulseGuard Native iOS',
   *   subtitle: 'SwiftUI & CoreLocation Companion App',
   *   category: 'Native iOS & Android',
   *   platform: 'Native iOS (Swift)',
   *   impactMetric: '60% Less Memory · Live Activities',
   *   year: '2025',
   *   role: 'Native iOS Engineer',
   *   featured: false,
   *   websiteUrl: 'https://your-ios-website.com/',
   *   description:
   *     'Pure native Swift & SwiftUI app featuring Dynamic Island Live Activities, Home Screen widgets, and hardware-accelerated animations.',
   *   techStack: ['swift', 'ios', 'xcode', 'firebase'],
   *   appStoreUrl: 'https://apps.apple.com/app/idYOUR_APP_ID',
   *   playStoreUrl: '#',
   *   isDemo: false,
   *   metrics: [
   *     { label: 'Memory Drop', value: '-60%' },
   *     { label: 'App Size', value: '14 MB' },
   *     { label: 'iOS Rating', value: '4.9 ★' },
   *     { label: 'Widget Latency', value: '< 100ms' },
   *   ],
   *   caseStudy: {
   *     problem: 'Describe the native platform requirement...',
   *     solution: 'Describe SwiftUI, ActivityKit, and Swift Concurrency implementation...',
   *     highlights: [
   *       'Dynamic Island Live Activities and zero-jank SwiftUI transitions...',
   *     ],
   *   },
   * },
   */
];
