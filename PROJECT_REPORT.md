# onVYBE — Social Movie & TV Series Curation Platform

> **Document Purpose:** Comprehensive feature inventory, technical specification, and academic/project report foundation for **onVYBE** (`D:\Project\CineFy`). Structured so a formal project report, presentation deck, or PDF/DOCX submission can be generated directly from these sections.

---

## 1. Project Report Foundations

### Topic
**onVYBE: A Social Movie & TV Series Discovery, Custom Playlist Curation, and Public Profile Showcase Platform**

### Objective
The primary objective of **onVYBE** is to design and build a responsive, full-stack web application that simplifies how users discover movies and television series, curate bounded personal collections, pin signature favorites, and share their taste publicly with others. Specifically, the project aims to:
1. Aggregate real-time movie and TV series metadata (posters, ratings, cast, trailers, genres, and similar titles) through the TMDB API inside a fast, dark-themed cinematic interface.
2. Replace rigid default buckets (like generic "Watchlist / Watched / Favorites") with intentional, user-named **Custom Playlists** (bounded to prevent clutter).
3. Give each user a concise identity showcase through a **Top 3** feature alongside **Public / Private** playlist visibility controls.
4. Enable frictionless social discovery via **@username Search**, **Public Profiles** (`/u/:username`), and **Direct Playlist Share Links** (`/playlist/:playlistId`) that require no authentication to view.

### Problem Statement
Modern entertainment viewers rely on scattered streaming services, static rating databases, and unorganized note apps or spreadsheets to track what they watch and recommend titles to friends. Most existing platforms either lock user collections behind rigid system-defined lists ("Watchlist" vs. "Favorites"), fail to distinguish movies from TV series with matching IDs cleanly, lack simple privacy controls per list, or force recipients to log in before viewing someone else's recommendations.

### Problem to be Solved
This project directly addresses five practical issues in media tracking and recommendation sharing:
1. **Unstructured & Bloated Personal Lists:** Infinite uncategorized watchlists become stale and hard to navigate, offering poor signal when deciding what to watch next.
2. **Rigid Curation Categories:** Users want thematic, mood-based lists (e.g., *Late Night Sci-Fi*, *Weekend Thrillers*) with meaningful names rather than fixed generic tabs.
3. **Lack of Immediate Taste Identity:** Long lists hide a person's true signature favorites when sharing a profile with friends or new followers.
4. **All-or-Nothing Sharing & Missing Privacy Controls:** Users need to keep certain personal lists private while cleanly sharing curated lists and public profiles via direct URLs without login friction for recipients.
5. **Cross-Media ID Collisions & Fragmented Discovery:** Movies and TV series frequently share identical numeric TMDB IDs (e.g., movie ID vs. TV series ID), which can cause misrouting or accidental overwrites unless typed consistently (`movie:<id>` vs. `tv:<id>`).

### Proposed Solution
**onVYBE** implements an end-to-end React + Node.js/Express + MongoDB architecture engineered around structured curation and effortless sharing:
1. **Unified TMDB Discovery Layer (`src/services/tmdb.js`):** Normalizes movies and TV series using composite unique identifiers (`uid = "${mediaType}:${id}"`) across trending rows, genre browsing, trailers, cast credits, and search results.
2. **Bounded Custom Playlists (`MAX_PLAYLISTS = 6`, `MAX_PLAYLIST_ITEMS = 10`):** Enforced both in MongoDB Mongoose schema validators (`BACKEND/models/User.js`) and Express API handlers (`BACKEND/index.js`) so every list stays intentional and scannable, manageable via a full-screen blurred picker modal (`PlaylistPickerModal.jsx`) and a personal Library dashboard (`Profile.jsx`).
3. **Top 3 Showcase (`MAX_TOP_MOVIES = 3`):** Users pin up to 3 signature titles directly from any movie or series detail page (`MovieDetails.jsx`) and manage slots `#1`–`#3` on their Library (`/profile`) and Public Profile (`/u/:username`).
4. **Granular Visibility & No-Auth Public Views:** Every playlist supports a `Public` (`isPublic: true`) or `Private` (`isPublic: false`) state toggled at creation or anytime from `/profile`. Backend endpoints (`GET /api/users/:username`, `GET /api/users/search`, and `GET /api/playlists/shared/:playlistId`) filter out private playlists from public profiles/search counts and return HTTP `403` for private shared links.
5. **User Discovery (`@username` Search & Shared Views):** Integrated username search (`SearchPage.jsx` + `Navbar.jsx`) alongside TMDB title search routes users cleanly to public curator profiles (`/u/:username`) and visual mixtape-style playlist pages (`/playlist/:playlistId`).

### Expected Outcome
Upon completion and deployment, **onVYBE** delivers:
- A cohesive full-stack media curation web application with verified REST APIs and responsive desktop/mobile UI.
- Fast client-side browsing across movies, TV series, trailers, genres, and profiles with dark smoked-obsidian glassmorphic styling and customizable `Ice` / `Rose` accent themes.
- Reliable privacy isolation where public playlists and Top 3 showcases are discoverable via `@username` search and shareable links, while private playlists remain inaccessible externally.
- Clean codebase maintainability supported by React Router lazy code-splitting, modular Mongoose validation, ESLint static checks, and repeatable API/browser verification.

---

## 2. Site & Brand Overview

- **Brand Name:** **onVYBE** (`OnVybeLogo.jsx` pairing italic serif `"on"` in Playfair Display Variable with geometric sans `"VYBE"` in Outfit Variable).
- **Visual Direction:** Dark cinematic smoked-obsidian surfaces (`glass`, `glass-strong`, `glass-pill`, `glass-sheen`), liquid-glass SVG refraction filter (`LiquidGlassFilter.jsx`), ambient twinkling background dots (`BlinkingDots.jsx`), and user-switchable **Ice Cyan** (`blue`) / **Rose** (`rose`) accent themes (`themeStore.js`, persisted in `localStorage`).
- **Typography:** `Sora Variable` (headings), `DM Sans Variable` (body copy), `JetBrains Mono Variable` (`.font-mono-num` metrics/badges), `Playfair Display Variable` & `Outfit Variable` (wordmark).

---

## 3. Complete Feature Catalog

### 3.1 Public Landing Page (`Landing.jsx` — shown at `/` when signed out)
- **Hero Introduction:** Brand wordmark, value proposition, and direct calls to action (**Get Started** -> `/register`, **Explore Trending** / **Sign In** -> `/login`).
- **What We Provide Feature Grid:** Four concise pointer cards highlighting core platform capabilities:
  - *Custom Playlists* (up to 6 playlists, up to 10 titles per playlist, rename/filter/sort anytime).
  - *One-Tap Save* (blurred full-screen picker modal from any movie or series detail page).
  - *Instant Sharing* (public playlist links displaying `@username` without requiring recipient login).
  - *Your Own Space* (`Ice Cyan` and `Rose` theme switching, clean movie/TV separation).
- **Scroll-Reactive Workflow Flowchart:** Interactive 4-step workflow (`01 Create Account` -> `02 Name Playlists` -> `03 Save via Pop-Up` -> `04 Share the Link`) powered by Framer Motion `useScroll` (`offset: ["start 85%", "end 95%"]`) and `useMotionValueEvent`, highlighting and glowing the active step sequentially as the user scrolls.

### 3.2 Authenticated Home & Discovery (`Home.jsx`, `Hero.jsx`, `RowSection.jsx`, `CategoryPage.jsx`)
- **Shown at `/` when signed in** (plus accessible browsing for movie/series discovery):
- **Hero Banner (`Hero.jsx`):** Spotlight showcase for featured/trending media with quick navigation to details.
- **Genre Discovery Bar (`Home.jsx`):** Quick links to 8 featured genres (`Action`, `Sci-Fi`, `Thriller`, `Drama`, `Comedy`, `Mystery`, `Animation`, `Crime`) mapped safely across both Movie and TV genre IDs (`MOVIE_TO_TV_GENRE` in `src/services/tmdb.js`).
- **Horizontal Curated Carousels (`RowSection.jsx`):**
  1. *Trending Movies* (`/trending/movie/week`)
  2. *Trending TV Series* (`/trending/tv/week`)
  3. *Top Rated Movies* (`/movie/top_rated`)
  4. *Top Rated Series* (`/tv/top_rated`)
  5. *Popular Worldwide* (`/movie/popular`)
  6. *On The Air Series* (`/tv/on_the_air`)
- **Genre Category Explorer (`CategoryPage.jsx` at `/category/:id/:name`):** Paginated discovery grid for any TMDB genre supporting movie and TV switching.

### 3.3 Movie & TV Series Detail Page (`MovieDetails.jsx` — `/movie/:id`, `/tv/:id`)
- **Rich Media Presentation:** Backdrop visual, poster artwork, title, release date, runtime, average TMDB rating badge, genres, overview, and metadata.
- **Cast & Crew Section:** Collapsible horizontal cast list fetched from TMDB `/credits`.
- **Trailer Playback (`TrailerModal.jsx`):** Embedded YouTube trailer modal triggered by the **Watch Trailer** action button.
- **Similar Titles Row:** Horizontal recommendations pulled from TMDB `/similar`.
- **Add to Playlist Pop-Up (`PlaylistPickerModal.jsx`):**
  - Full-screen blurred backdrop overlay (`backdrop-blur`), keyboard `Escape` support, and body-scroll lock.
  - Displays all user playlists (`0/6` up to `6/6`) with per-playlist capacity indicator (`items.length / 10`), visual saved state (`Saved`), and lock state when a playlist reaches the 10-item cap.
  - Directs new users without playlists to their Library (`/profile`) via a **Go to Library** button.
- **Top 3 Toggle Pill:** Displays `Top 3 (count/3)` or active amber badge `In Top 3 (count/3)`, allowing one-click pinning/unpinning right from any movie or series detail page and enforcing the 3-title cap via server validation and toast feedback.

### 3.4 Personal Library & Profile (`Profile.jsx` — Protected `/profile`)
- **Library Hero Banner:** Dynamic blurred poster backdrop from saved artwork, user display name, `@username`, live counters (`Top 3` count, `Playlists` count out of 6, unique saved `Titles`), **Public Profile** shortcut link (`/u/:username`), **Theme Switcher** (`Ice` / `Rose`), **Browse** CTA, and **Sign Out**.
- **My Top 3 Showcase:**
  - Dedicated 3-slot grid (`#1`, `#2`, `#3`) displaying spotlight poster cards with rank badges, media type (`Movie` / `Series`), year, rating, direct link to details, and instant remove (`X`) action.
  - Unfilled positions render clear empty-slot prompts linking to `/search`.
- **Custom Playlist Management (Max 6 Lists, Max 10 Items Each):**
  - **Create Playlist Form:** Inline expandable form accepting up to 40 characters plus an inline **Public / Private** selector (`newPlaylistPublic` toggle) before creation.
  - **Playlist Tabs & All Playlists View:** Switch between `All Playlists` or any single playlist tab (persisted via `localStorage`).
  - **In-Library Filter & Sort:** Instant text filtering (`Filter titles...`) and 3-way sorting (`Added Order`, `Top Rated`, `Title A-Z`).
  - **Per-Shelf Controls:**
    - Inline **Rename** (`PATCH /api/playlists/:playlistId`).
    - One-click **Public / Private** visibility toggle (`Globe` / `Lock` pill updating `isPublic`).
    - **Share** button copying `/playlist/:playlistId` to clipboard (visually dimmed and guarded with an explanatory toast when the playlist is `Private`).
    - Two-step **Delete** confirmation (`Confirm Delete` / `Cancel`).
    - Individual title **Remove** action on movie/series cards with optimistic UI rollback on error.

### 3.5 Unified Title & `@username` Search (`Navbar.jsx` + `SearchPage.jsx` — `/search`)
- **Navbar Search:** Desktop expandable pill input and mobile drawer search input (`Search titles or @users...`) routing to `/search?q=...`.
- **Simultaneous Multi-Source Search (`SearchPage.jsx`):** Runs TMDB movie search, TMDB TV series search, and backend user lookup (`GET /api/users/search?q=...`) in parallel (`Promise.allSettled`), automatically stripping leading `@` characters.
- **Filter Tabs:** `All`, `Users (N)`, `Movies (N)`, and `TV Series (N)` — auto-selecting `Users` when a query starts with `@`.
- **Matching Profiles Cards:** Clickable profile cards displaying `fullName`, `@username`, `X/3 Top Picks`, and `Y Public Playlists` (excluding private playlists from the count), linking directly to `/u/:username`.
- **Paginated Media Results & Suggestions:** Grid of `<MovieCard compact={true} />` results, `Load More Matches` pagination, and quick suggestion chips (`Breaking Bad`, `Interstellar`, `Stranger Things`, `Dune`, `The Last of Us`).

### 3.6 Public User Profile (`PublicProfile.jsx` — `/u/:username`)
- **Zero-Auth Public View:** Anyone (signed in or signed out) can open `/u/:username` or click a profile from search results / shared playlist curator cards.
- **Curator Banner:** Dynamic backdrop, `Public Profile` pill, `fullName`, `@username`, `{topMovies.length} / 3 Top Picks`, `{playlists.length} Public Playlists`, **Copy Profile Link**, and **Explore onVYBE**.
- **Top 3 Picks Showcase:** Displays the user's pinned `#1`–`#3` movies/series with direct navigation to each title page.
- **Public Playlists Only:** Displays every playlist where `isPublic !== false` with `{items.length} / 10 titles`, a `Public` badge, copyable share link button, direct link to `/playlist/:id`, and responsive poster card grid. Private playlists are never returned or exposed.

### 3.7 Shared Playlist Showcase (`SharedPlaylist.jsx` — `/playlist/:playlistId`)
- **Editorial Mixtape Layout:** Auto-generated 2x2 poster mosaic artwork cover (or single poster / icon fallback), blurred atmospheric header, playlist title, title count, average TMDB rating, **Copy Link**, and **Explore onVYBE**.
- **Linked Curator Card:** Displays the playlist creator's `fullName` and `@username`, linking directly to `/u/:username`.
- **Interactive Filtering & Sorting:** Public viewers can filter by `All`, `Movies`, or `TV Series`, search within the playlist, and sort by `Added Order`, `Top Rated`, or `Title A-Z`.
- **Privacy Enforcement:** Attempting to load a private playlist (`isPublic: false`) returns HTTP `403` and renders a clean `"Playlist Unavailable — This playlist is private."` state.

---

## 4. Technical Architecture & Verified Stack

### Frontend (`package.json` — `onvybe`)
| Layer | Package / Tool | Version / Configuration |
| :--- | :--- | :--- |
| UI Framework | React & React DOM | `^19.2.5` (with `babel-plugin-react-compiler` `^1.0.0`) |
| Build Tooling | Vite & `@vitejs/plugin-react` | `^8.0.10` / `^6.0.1` |
| Routing | `react-router-dom` | `^7.15.0` (route-level `React.lazy` + `Suspense`) |
| Styling | Tailwind CSS & `@tailwindcss/vite` | `^4.2.4` + `clsx` + `tailwind-merge` |
| Motion & Scroll | `framer-motion`, `gsap`, `@gsap/react` | `^12.38.0` / `^3.15.0` / `^2.1.2` |
| Carousels & Icons | `swiper`, `lucide-react`, `react-icons` | `^12.1.4` / `^1.35.0` / `^5.6.0` |
| State & Notifications | `zustand`, `sonner`, `axios`, `react-helmet-async` | `^5.0.15` / `^2.0.8` / `^1.16.0` / `^3.0.0` |
| Typography | `@fontsource-variable/*` | DM Sans, Sora, Outfit, Playfair Display, JetBrains Mono, Manrope, Plus Jakarta Sans, Space Grotesk, Dancing Script |

### Backend (`BACKEND/package.json`)
| Layer | Package | Version |
| :--- | :--- | :--- |
| Runtime & Server | Express | `^5.2.1` |
| Database ODM | Mongoose (MongoDB Atlas / URI) | `^9.9.4` |
| Auth Tokens | `jsonwebtoken` | `^9.0.3` (1-day JWT expiry via `Bearer` token middleware `BACKEND/middleware/auth.js`) |
| Cross-Origin & Config | `cors`, `dotenv` | `^2.8.6` / `^17.4.2` |

---

## 5. Database Schema & Business Rules (`BACKEND/models/User.js`)

| Constant / Field | Rule / Type | Purpose |
| :--- | :--- | :--- |
| `MAX_PLAYLISTS` | `6` | Hard cap on custom playlists per user |
| `MAX_PLAYLIST_ITEMS` | `10` | Hard cap on saved titles inside each playlist |
| `MAX_TOP_MOVIES` | `3` | Hard cap on pinned titles in `user.topMovies` |
| `playlistItemSchema` | `id`, `media_type` (`movie` \| `tv`), `uid` (`${mediaType}:${id}`), `title`, `name`, `poster_path`, `vote_average`, `overview`, `release_date`, `addedAt` | Consistent normalized media record preventing movie/TV ID collisions |
| `playlistSchema` | `name` (trimmed, max 40 chars), `isPublic` (Boolean, default `true`), `items` (`<= 10`), `createdAt` | Per-playlist visibility and bounded title list |
| `userSchema` | `fullName`, `username` (unique), `password`, `topMovies` (`<= 3`), `playlists` (`<= 6`) | Core user document & personal curation state |

---

## 6. REST API Reference (`BACKEND/index.js`)

| Method & Path | Auth | Behavior & Validation |
| :--- | :--- | :--- |
| `GET /` & `GET /health` | Public | API status and MongoDB connection state check |
| `POST /register` | Public | Creates new user with `fullName`, unique `username`, `password` |
| `POST /login` | Public | Validates credentials and returns 1-day JWT `token` + user info |
| `GET /api/profile` | JWT (`auth`) | Returns `fullName`, `username`, caps (`6`, `10`, `3`), `topMovies`, and all `playlists` |
| `POST /api/top-movies` | JWT (`auth`) | Toggles a movie/TV item in `topMovies`; returns `400` if adding beyond 3 items |
| `POST /api/playlists` | JWT (`auth`) | Creates a playlist (`name <= 40`, `isPublic` default `true`, optional initial `item`); enforces `<= 6` playlists & unique names (`409`) |
| `PATCH /api/playlists/:playlistId` | JWT (`auth`) | Updates playlist `name` and/or `isPublic` boolean |
| `DELETE /api/playlists/:playlistId` | JWT (`auth`) | Permanently removes an owned playlist |
| `POST /api/playlists/:playlistId/items` | JWT (`auth`) | Toggles a movie/TV item (`id` + `media_type`) inside a playlist; enforces `<= 10` items (`400`) |
| `GET /api/playlists/shared/:playlistId` | Public | Returns playlist & owner info if `isPublic !== false`; returns `403` when `isPublic === false` |
| `GET /api/users/search?q=` | Public | Case-insensitive username search (strips leading `@`, sorts prefix matches first); returns `{ username, fullName, topCount, publicPlaylistCount }` |
| `GET /api/users/:username` | Public | Returns public user profile (`user`, `topMovies`, and strictly `isPublic !== false` `playlists`) |

---

## 7. Frontend Routes Map (`src/routes/AppRoutes.jsx`)

| Route | Component | Access | Description |
| :--- | :--- | :--- | :--- |
| `/` | `Home` (signed in) / `Landing` (signed out) | Public | Discovery carousels or landing showcase |
| `/movie/:id` | `MovieDetails` (`mediaType="movie"`) | Public | Movie details, trailer, cast, Top 3 toggle, Playlist picker |
| `/tv/:id` | `MovieDetails` (`mediaType="tv"`) | Public | TV series details, trailer, cast, Top 3 toggle, Playlist picker |
| `/search` | `SearchPage` | Public | Unified Movies, TV Series, and `@username` search |
| `/category/:id/:name` | `CategoryPage` | Public | Paginated genre discovery for movies and TV shows |
| `/u/:username` | `PublicProfile` | Public | Public showcase showing Top 3 picks & Public Playlists |
| `/playlist/:playlistId` | `SharedPlaylist` | Public (if `isPublic`) | Shareable mixtape playlist page with curator attribution |
| `/profile` | `Profile` | Protected (`ProtectedRoute`) | Personal Library, My Top 3 editor, playlist & privacy manager |
| `/login` | `Login` | Public | Username & password authentication |
| `/register` | `Register` | Public | Account registration |

---

## 8. High-Level System Flow

```mermaid
flowchart LR
    A["Visitor / User"] --> B["Discover Movies & TV (TMDB API)"]
    A --> C["Search Titles or @username (/search)"]
    B --> D["Title Details (/movie/:id | /tv/:id)"]
    D --> E["Pin to Top 3 (Max 3)"]
    D --> F["Add via Blurred Pop-Up (Max 6 Lists x 10 Titles)"]
    E --> G["Library (/profile)"]
    F --> G
    G --> H{"Set Visibility"}
    H -->|Public| I["Visible on Public Profile (/u/:username) & Share Link (/playlist/:id)"]
    H -->|Private| J["Hidden from Search & Public Profile (403 on Share Link)"]
    C -->|Click User Card| I
```

---

## 9. Deployment Configuration & Production Readiness Notes

- **Deployment Targets Present in Repo:** `render.yaml` / `BACKEND/Procfile` (backend Node service), `vercel.json` / `netlify.toml` (SPA client routing rewrites), and `.env.example` / `BACKEND/.env.example`.
- **Current Engineering Limitations Identified in Codebase (for Report Discussion / Future Work):**
  1. **Password Hashing (`BACKEND/index.js` lines 64–96):** User passwords in `/register` and `/login` are currently compared as plaintext rather than hashed with `bcrypt` / `argon2` — recommended as the top security upgrade before wider production rollout.
  2. **Environment Secret Fallbacks (`BACKEND/index.js`, `BACKEND/middleware/auth.js`, `src/services/tmdb.js`):** Fallback strings exist for local convenience (`JWT_SECRET`, `MONGODB_URI`, `VITE_TMDB_API_KEY`); production deployments should require explicit environment variables and proxy TMDB calls server-side if key concealment is desired.
  3. **Automated Test Suite:** End-to-end verification currently relies on syntax checks, ESLint (`npx eslint src`), production Vite builds (`npm run build`), integration HTTP scripts, and browser automation rather than a permanent CI test runner (`Vitest` / `Playwright` / `Supertest`) committed under a test script.
