<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.svg">
    <img src="assets/logo-light.svg" alt="StreamISO" width="520">
  </picture>
</p>

<p align="center">
  <b>Your DVD ISO and audio CD collection, as a self-hosted streaming library.<br>
  Real DVD menus, in any browser or on your TV.</b>
</p>

<p align="center">
  <img alt="Docker Compose" src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white">
  <img alt="Go 1.26" src="https://img.shields.io/badge/Go-1.26-00ADD8?logo=go&logoColor=white">
  <img alt="Vibe coded" src="https://img.shields.io/badge/vibe-coded-ff69b4">
  <img alt="License: Apache 2.0" src="https://img.shields.io/badge/license-Apache%202.0-blue">
  <img alt="Status: early prototype" src="https://img.shields.io/badge/status-early%20prototype-orange">
</p>

# StreamISO

StreamISO scans folders of DVD `.iso` images and audio CD images (`.cue` + `.bin`), shows them as a poster grid,
and plays them with the original menus, extras, audio tracks and subtitles. Playback is **real disc navigation**
(VLC + libdvdnav) running on your server and streamed to the browser over WebRTC, so a TV or any device with a
modern browser can use your discs without decoding anything itself.

> **Status: early prototype (v0.6).** Built for a single viewer on a home network. See [Limitations and security](#limitations-and-security).

## Screenshots

<p align="center">
  <img src="assets/screenshots/catalog.jpg" alt="Catalog" width="640"><br>
  <sub>StreamISO user catalog</sub>
</p>

<p align="center">
  <img src="assets/screenshots/dvd-menu.gif" alt="Navigating a DVD's own menus in the browser" width="640"><br>
  <sub>Navigating a DVD's real menus in the browser (VLC + libdvdnav, streamed over WebRTC)</sub>
</p>

## About this project (read this first)

**StreamISO is a "vibe coded" project.** It was designed, written and debugged in a long conversation between its
author, who steered the idea and tested every build on a real home server, and an AI assistant
([Claude](https://claude.ai) by Anthropic), which wrote essentially all of the code and this documentation.

What that means in practice:

- It works for the author's setup, but it has had **no formal code review and no security audit**, and its automated
  tests cover only parts of it (the catalog's rules and API access in Go, the library's rules in the web page). Most
  pieces were exercised with a real VLC, real disc images and mock servers during development.
- The author tested the play button, DVD menus, audio CDs and resume on a Windows PC with Docker Desktop and on a phone browser (see [Running on Windows](#running-on-windows)).
  Other setups (Linux servers, TVs, other browsers) and the TMDB lookups have had less testing, and some pieces were only checked against simulated services while building.
  If something misbehaves, please open an issue with the details.
- Treat it as a home-lab tool. Read the code before you trust it, and do not expose it to the internet.

Bug reports, fixes and tests are very welcome. See [Contributing](#contributing).

## Why this exists

A shelf of DVDs and CDs you own is awkward to use: the discs are in a box, the TV has no drive, and ripping to
plain video files throws away the menus, extras, language and subtitle choices that make a DVD a DVD.

StreamISO keeps the disc **as it is** (an `.iso` or a BIN/CUE image) and gives it a modern front door: a poster library,
search and filters, covers and metadata, a streaming-style player with a seek bar, and "continue where you left off".
The server does the work that an old DVD player would do, and any screen with a browser becomes the TV.

## Features

**Library**
- Poster grid with search, sorting and filters (genre, type), separate **DVDs** and **Music CDs** sections
- Discs already watched or listened to are hidden while the **Hide watched** switch (eye button) is on, as it is at first; turn it off to show them (a season or film on several discs stays until all its discs are)
- Automatic covers, synopses, years and genres: **TMDB** for DVDs (free API key), **MusicBrainz + Cover Art Archive** for CDs (no key)
- Smart matching for long file names (falls back to shorter names, down to the series name), plus a **Search again** button in the editor for manual searches
- Season discs get the poster of their own season (`Show S02 D1.iso`, or a season set in the editor)
- The discs of a season, or of a film on several discs (`Titanic Disc 2.iso`), form one card
- **Choose online poster** in the editor shows every poster TMDB has for the title, and the other titles the search finds
- Metadata you control: title, year, genres, synopsis, **season / disc number**, watched flag, custom cover
- Covers fill their space, or are shown whole (centered over a blurred copy of themselves) if you choose so in the editor; audio CD covers are square
- Edits are tied to a fingerprint of each image, so renaming or moving files loses nothing
- Navigable with arrow keys (TV remote)

**DVD playback**
- The actual disc: menus, buttons, chapters, extras, audio and subtitle selection (VLC + libdvdnav)
- Streaming-style control bar: play/pause, seek bar with times, chapter skip, ±10 s, volume, audio and subtitle menus, **Disc menu** button, fullscreen
- A big play button starts the disc, so the menu never starts half-played and the browser allows sound
- Remote-friendly: media keys and arrow keys work; menu navigation falls back to VLC directly when the stream does not have keyboard control

**Audio CDs (BIN/CUE)**
- Cover, artist, track list, previous/next track, gapless playback
- Track titles and artists from the cue sheet

**Resume**
- Remembers where you stopped, for DVDs and CDs (track and time). Discs in progress are listed first, under **Continue watching**, with a progress bar on the poster: click to continue, **↺** to start over, **✕** to remove it from the list (it then starts over)

**Setup**
- Docker Compose, no GPU required, nothing to install besides Docker (the web page is built inside the image)
- Separate folders for DVDs and CDs (`DVD_DIR`, `CD_DIR`)

## How it works

```
Browser / TV ──> catalog (port 8080) ── writes ──> ./state/current ──> launcher starts VLC
      │               │
      │               └── player controls ──> VLC remote-control port 4212 (internal only)
      └───────── WebRTC (port 8081) <── Neko + VLC
                   video, audio, key presses
```

- **catalog**: a small Go service (standard library only), built in hexagonal layers (see [`catalog/README.md`](catalog/README.md)). Scans the images, serves the library UI and API, stores your edits and resume positions, looks up covers, and tells the player which disc to open.
- **neko**: the [Neko](https://github.com/m1k1o/neko) VLC image. VLC opens the ISO with `dvdnav://`, so the disc menu is interpreted on the server exactly like a hardware player. Neko captures that screen and streams it over WebRTC; key presses from your browser or remote go back to VLC.
- **launcher** (`neko/launcher.sh`): runs inside the Neko container, watches the state file written by the catalog and (re)starts VLC for the chosen disc.
- **player page** (`/player`): embeds the Neko stream (`cast=1`, which makes Neko hide its own buttons) and draws the control bar on top. The bar talks to the catalog, which relays commands to VLC's remote-control (rc) interface, so seeking, volume, tracks and chapters are real VLC operations.
- One viewing session at a time: opening another disc replaces the current one.

## How it was built

Some of the decisions behind the code, for anyone reading or contributing:

- **Do not re-implement a DVD player.** DVD menus are programs (a virtual machine on the disc). VLC with libdvdnav already runs them, so StreamISO drives a real VLC and streams its screen, instead of trying to play ISO files in the browser.
- **Neko for the streaming.** Neko already turns a Linux desktop into a low-latency WebRTC stream with input forwarding. StreamISO uses its VLC image as is, and adds a small injected script (`neko/neko-inject.html`, applied at container start by `neko/patch-neko.sh`) that reports mouse activity, media keys and "video is ready" to the page that embeds it.
- **VLC's rc interface as the control channel.** Everything the control bar does (state, time, seek, volume, chapters, audio and subtitle tracks, DVD menu) goes through VLC's text-based remote-control interface on an internal port. `catalog/internal/adapters/vlc` is a small client for it.
- **Audio CDs as one continuous raw stream.** A BIN image is played with VLC's `rawaud` demuxer as a single 44.1 kHz stereo stream, and a track is just a time offset taken from the cue sheet (`catalog/internal/adapters/media/cue.go`). That gives gapless playback and cheap seeking.
- **Discs open paused.** The browser's audio and video connect a moment after VLC starts, so the first seconds used to be lost. VLC now starts paused and is released once the browser is connected (CDs) or the viewer clicks the big play button (DVDs).
- **Resume by position, not by file.** Positions are saved from the player's status poll and keyed by the image fingerprint, so they survive renames. A DVD is resumed by jumping to the saved title and time through rc while still paused.
- **Plain files, no database.** The catalog is rebuilt in memory from a folder scan. User edits live in `data/library.json`, covers and lookup results in `data/`, and the "what is playing" state in a single file shared with the launcher.
- **A small, typed front end.** The web page is TypeScript with [Preact](https://preactjs.com) (about 4 KB), bundled by Vite into static files that the catalog serves. It is built inside the catalog's Docker image, so nothing needs to be installed, and it makes no external requests. See [`web/README.md`](web/README.md).
- **Ports and adapters.** The catalog's rules and use cases talk to files, VLC, Neko, TMDB and MusicBrainz only through interfaces, so each of those can change on its own. It was first written in Python; the Go version gives the same answers and keeps the same files (the Python code is in the history).

## Technical overview

**Languages and sizes** (about 11,900 lines in total, without documentation)

| Language | Where | Lines |
|---|---|---|
| Go 1.26 | `catalog/cmd`, `catalog/internal`: HTTP API, use cases, rules, and the adapters for files, VLC, Neko, TMDB and MusicBrainz (with ~690 lines of tests) | ~7,220 |
| TypeScript + Preact | `web/src`: the library and the player pages | ~2,870 |
| JavaScript | `neko/neko-inject.html` (bridge between the stream and the player page) | ~200 |
| CSS | `web/src/library/library.css`, `web/src/player/player.css` | ~630 |
| Bash | `neko/launcher.sh`, `neko/patch-neko.sh` | ~220 |
| Lua | `neko/streamiso.lua` (DVD menus and the Blu-ray pop-up menu inside VLC) | ~60 |
| Make + POSIX shell | `Makefile` (`make env`, which asks for the settings and writes `.env`) | ~380 |
| Config | `docker-compose.yml` and its overrides, the Dockerfiles, `neko/vlc.conf` (supervisord), the CI workflow | ~330 |
| SVG | logo and icons in `assets/` and `web/public/` | |

**Tools and components**

| Tool | Role |
|---|---|
| Go's standard library | The whole catalog service: HTTP server, JSON, the clients for VLC, TMDB, MusicBrainz and Neko. No other package |
| VLC 3 (inside Neko) | Plays the discs. `dvdnav://` for DVD menus, the `rawaud` demuxer for raw CD images, and the `rc` remote-control interface for the control bar |
| Neko | Streams the VLC screen over WebRTC and forwards keyboard and mouse. Runs VLC under supervisord, with a lightweight window manager |
| Docker Compose | Two services, `neko` and `catalog`, sharing a read-only media mount and a `state/` folder |

Used only while developing (not part of the repository): a real VLC, ffmpeg, dvdauthor and genisoimage to build test discs,
headless Chromium with Playwright for UI checks, and small mock servers standing in for TMDB, MusicBrainz and the Cover Art Archive.

**Ports**

| Port | Service | Published |
|---|---|---|
| 8080 (`CATALOG_PORT`) | Catalog web UI and API | yes |
| 8081 (`NEKO_PORT`) | Neko web UI (WebRTC signalling) | yes |
| 52000-52100/udp | WebRTC media | yes |
| 4212 | VLC remote control (rc), no authentication | **no**, internal network only |

**Files the app writes**

| Path | Content |
|---|---|
| `data/library.json` | Your edits (title, year, genres, season, watched, ...), keyed by disc fingerprint |
| `data/resume.json` | Saved playback positions, keyed by disc fingerprint |
| `data/meta/<id>.json` | Cached TMDB / MusicBrainz results (a `miss` flag records "nothing found") |
| `data/covers/<id>.jpg` | Covers downloaded from TMDB or the Cover Art Archive |
| `data/covers_custom/<fingerprint>.*` | Covers you uploaded |
| `state/current` | The disc being played, read by the launcher (see below) |

**Identifiers.** A disc `id` is the first 12 characters of the SHA-1 of its relative path. Your edits and positions use a
separate **fingerprint** (volume label, creation date, size for ISOs), so they survive renames and moves.

**Player state file.** The catalog writes one line to `state/current` and the launcher in the Neko container acts on it:
an ISO path (open as a DVD), `bluray:<iso>` (a Blu-ray image, with its menus), `cd-s16l:<bin>` or `cd-s16b:<bin>` (raw audio CD image, little or big endian), `file:<path>`
(an ordinary audio file referenced by a cue sheet), or an empty file (close VLC). The launcher refuses any path outside
`/media/` or containing `/../`.

**HTTP API** (used by the web UI and the apps; there is no login, and pages on other origins need `API_KEY`, see [`docs/API.md`](docs/API.md#who-may-call-the-api))

| Endpoint | Purpose |
|---|---|
| `GET /api/discs` | The library |
| `GET /api/cover/<id>` | Cover image (custom, next to the disc, downloaded, or generated) |
| `PUT /api/disc/<id>/meta` | Save or clear your edits |
| `POST /api/disc/<id>/watched` | Toggle watched / listened |
| `POST /api/disc/<id>/lookup` | Search online again, optionally with another name |
| `POST` and `DELETE /api/disc/<id>/cover` | Upload or remove a custom cover |
| `POST /api/play/<id>` | Open a disc (`{"resume": true}` to continue) |
| `POST /api/stop` | Stop and close VLC |
| `GET /api/player`, `GET /api/player/status` | Player info, and state / time / volume / tracks (polled once per second) |
| `POST /api/player/cmd` | Control VLC: `toggle`, `seek`, `volume`, `audio`, `subtitle`, `menu`, `nav`, `chapter_*`, `track*`, `start`, `resume_apply` |
| `POST /api/disc/<id>/resume/clear` | Forget where a disc was left |
| `GET /api/disc/<id>/posters`, `POST /api/disc/<id>/poster` | The posters TMDB has for a disc, and picking one |
| `POST /api/stream/hls`, `GET /api/hls/<file>` | The plain video (HLS) for TVs without WebRTC |
| `POST /api/rescan`, `GET /healthz` | Rescan the folders (also automatic every 30 s, in the background), health check |

**Other settings.** Stream quality (`STREAM_RESOLUTION`, `STREAM_FPS`, `STREAM_BITRATE`) and DVD deinterlacing
(`DVD_DEINTERLACE`) are set in `.env`: see [Stream quality](#stream-quality). The Neko container gets 1 GB of shared memory (`shm_size`), which a browser-like desktop needs. Neko's `NEKO_SESSION_IMPLICIT_HOSTING` is on, so
whoever interacts with the video gets control. Uploaded covers are limited to 8 MB. Advanced overrides for development and
tests: `TMDB_API_URL`, `TMDB_IMAGE_URL`, `MUSICBRAINZ_URL`, `COVERART_URL`, `VLC_RC_HOST`, `VLC_RC_PORT`.

## Dependencies

**To run it**

| Dependency | Used for |
|---|---|
| Docker with Compose v2 | Runs both services |
| [`ghcr.io/m1k1o/neko/vlc`](https://github.com/m1k1o/neko) image (Apache-2.0) | Linux desktop with VLC, streamed over WebRTC. VLC and libdvdnav come with it |
| Go 1.26 (build image `golang:1.26-alpine`, run on `alpine:3.23`) | The catalog service, built when the image is |
| Node 22 (build image `node:22-alpine`), Preact, TypeScript, Vite | The web page, built when the image is (`web/package.json`) |
| A modern browser with WebRTC | Viewing (desktop, phone, or a TV browser) |

**Optional online services** (the library works without them; you just get placeholder covers)

| Service | Used for | Key |
|---|---|---|
| [TMDB](https://www.themoviedb.org) | DVD covers, synopses, genres | Free API key (`TMDB_API_KEY`) |
| [MusicBrainz](https://musicbrainz.org) and [Cover Art Archive](https://coverartarchive.org) | CD album data and covers | None (a contact in `MUSICBRAINZ_CONTACT` is requested by MusicBrainz) |

Running StreamISO needs only Docker: the catalog image is built with Go and Node, and holds neither.

## What is done and what is not

**Done**
- DVD ISO library, DVD playback with menus, audio CD (BIN/CUE) library and playback
- Unprotected Blu-ray images with their menus (see [Blu-ray](#blu-ray))
- TMDB and MusicBrainz lookups, manual "Search again", custom covers, metadata editing
- Streaming-style player bar, menu pad, resume, start button, own loading screen
- Plain video (HLS) for TVs whose WebRTC cannot connect
- [Apps](#apps) for Android, Samsung (Tizen) and LG (webOS) TVs, and watching away from home through
  [Tailscale](#watching-from-another-network-tailscale)
- Docker Compose setup, project logo and icons

**Known gaps**
- No login (see [Limitations and security](#limitations-and-security))
- One viewing session at a time
- Automated tests cover only parts of the server (CI runs them, with the web page's, on every change)
- Not yet verified against the real services in every case (see the note at the top)
- Protected Blu-ray images, Blu-ray resume, CD images split into one file per track, and mixed-mode CDs are not
  supported

See the [Roadmap](#roadmap).

## Quick start

Requirements: Docker with Compose v2, and a folder of DVD ISO images and/or audio CD images.

1. Copy `.env.example` to `.env` (keep every line: its values are the defaults) and set:
   - `DVD_DIR`: folder with your DVD `.iso` images, and `CD_DIR`: folder with your audio CD images (`.cue` + `.bin`). Subfolders are scanned too. They can be the same folder or different ones, and either can be left empty if you have only one kind.
   - `SERVER_IP`: the server's IP on your network (the address your browser/TV uses to reach it)
   - `NEKO_PASSWORD` and `NEKO_ADMIN_PASSWORD`: any passwords of your own, instead of the defaults
   - `API_KEY`, if you will use the TV apps (see [Apps](#apps))

   Or run `make env`: it asks for each setting, with defaults found on this machine (IP and Tailscale IP, free
   ports, media folders, CPU cores, locale, random passwords), and writes `.env`. Run it again to change settings:
   the current values become the defaults and the old file is kept as `.env.bak`.
2. Start it:

   ```bash
   docker compose up -d --build
   ```
3. Open `http://SERVER_IP:8080` and pick a disc.

Test in a desktop browser first, then on the TV.

## Configuration (`.env`)

| Variable | Default | Description |
|---|---|---|
| `DVD_DIR` | empty | Folder with your DVD ISO images, mounted read-only |
| `CD_DIR` | empty | Folder with your audio CD images (`.cue` + `.bin`), mounted read-only |
| `BLURAY_DIR` | empty | Folder with your Blu-ray ISO images (unprotected), mounted read-only. Optional: Blu-ray images among the DVDs are recognized anyway. See [Blu-ray](#blu-ray) |
| `SERVER_IP` | (required) | Server IP on your network; used for WebRTC. Several IPs are separated by commas, e.g. the LAN IP and the [Tailscale](#watching-from-another-network-tailscale) IP |
| `NEKO_PASSWORD` | `neko` | Password the catalog uses to log into the player |
| `NEKO_ADMIN_PASSWORD` | `change-this-password` | Neko admin password |
| `CATALOG_PORT` | `8080` | Catalog web UI port |
| `NEKO_PORT` | `8081` | Player (Neko) web port |
| `NEKO_PUBLIC_URL` | empty | Player URL if it sits behind a reverse proxy |
| `API_KEY` | empty | Key the TV apps send to call the API (type it in their Settings). Without it, the API refuses other origins. See [`docs/API.md`](docs/API.md#who-may-call-the-api) |
| `ALLOWED_HOSTS` | empty | Public names the library is opened by, comma-separated (e.g. `streamiso.example.com` behind a reverse proxy). IP addresses, `localhost`, names without dots and home or Tailscale names (`.local`, `.lan`, `.home.arpa`, `.ts.net`) always work; any other name is refused, against DNS rebinding. See [`docs/API.md`](docs/API.md#who-may-call-the-api) |
| `TMDB_API_KEY` | empty | Enables automatic covers, synopses and genres |
| `TMDB_LANGUAGE` | `en-US` | Language of TMDB results (e.g. `pt-BR`, `es-ES`). A title is found by its name in any language; its synopsis comes in this language, or in English when TMDB has no translation. After a change, the synopses and genres already found are fetched again in the new language (the match and the cover stay) |
| `MUSICBRAINZ_CONTACT` | empty | E-mail or project URL sent in the User-Agent, as MusicBrainz asks |

### Stream quality

VLC plays the disc full screen on the Neko container's virtual screen, and Neko encodes that screen live as H.264 for
WebRTC. So the picture you see depends on these `.env` settings, not on VLC:

| Variable | Default | What it does |
|---|---|---|
| `STREAM_RESOLUTION` | `1024x576` | Size of the screen VLC draws on. `1024x576` is 16:9 at the height of a DVD (720x480 NTSC, 720x576 PAL), so it keeps all the disc's detail. A bigger screen adds none: it scales the picture up on the server instead of on the TV, costs more CPU and spreads the same bit rate over more pixels |
| `STREAM_FPS` | `30` | Frames per second. `30` suits NTSC discs, `25` suits PAL discs |
| `STREAM_BITRATE` | `4000` | Video bit rate in kbit/s. Raise it if fast scenes show blocks or blur. Neko's own default is about 2000 |
| `BLURAY_RESOLUTION` | `1920x1080` | The screen size while a Blu-ray plays: the catalog switches to it when one opens, and back to `STREAM_RESOLUTION` for any other disc, through Neko's API (it needs `NEKO_ADMIN_PASSWORD`). A Blu-ray is 1920x1080, so here a bigger screen does add detail. Empty keeps one size for every disc. It must be a size Neko's screen offers (1920x1080, 1280x720 and 1024x576 are) |
| `BLURAY_BITRATE` | `8000` | Video bit rate in kbit/s whenever the screen is taller than 720 lines (a Blu-ray at 1920x1080). Measured with one viewer, a Blu-ray film takes about 4.5 server cores at 1920x1080 and 10000 kbit/s, and about 2 at 1280x720: the server has no GPU, so VLC draws the picture in software (OpenGL, the only VLC output that shows Java menus) |
| `HLS_BITRATE` | `2500` | Video bit rate in kbit/s of the plain video (HLS) for TVs that cannot use WebRTC. See below |
| `DVD_DEINTERLACE` | `yadif` | How VLC removes the combing of interlaced DVDs: `yadif`, `yadif2x` (smoother, twice the frames, more CPU), `blend`, `bob`, or `off`. Discs flagged as progressive are left alone |
| `ENCODER_THREADS` | `4` | Threads of the video encoder (x264 or VP8), for the stream and the plain video. `make env` gives a smaller CPU fewer |
| `STREAM_KEYINT` | empty | **Experiment.** Frames between keyframes; empty is `STREAM_FPS`, one a second. Twice that saves bit rate for the same picture, but a viewer who connects (or a stream that reconnects) waits longer for the picture |
| `STREAM_H264_PROFILE` | empty | **Experiment.** H.264 profile of the stream: empty is `constrained-baseline`, which every WebRTC client takes. `main` or `high` compress better (about 10% at the same bit rate), but some TVs and browsers then show no picture |

Apply changes with `docker compose up -d`, which recreates the player container (an open disc is closed).

**Codec.** H.264 is decoded in hardware by TVs, phones and browsers, and costs the server less CPU than VP8 for the same
picture. With a DVD playing on an 8-thread laptop, the Neko container used about 1.8 cores with VP8 at 1280x720, 1.3
with VP8 at 1024x576, and 1.1 with H.264 at 1024x576. If a TV or browser shows a black picture with sound, its WebRTC
has no H.264: switch to VP8 by adding this line to `.env` and running `docker compose up -d`:

```ini
COMPOSE_FILE=docker-compose.yml:docker-compose.vp8.yml
```

(With `;` instead of `:` when Docker runs on Windows.) [`docker-compose.vp8.yml`](docker-compose.vp8.yml) only
changes the codec and its encoder settings; the other stream settings still apply.

**Encoding on an Intel GPU (Linux).** A small server (Celeron, Pentium Silver, N100...) may not keep up with x264, and
the picture stutters. If it has an Intel GPU with Quick Sync, [`docker-compose.vaapi.yml`](docker-compose.vaapi.yml)
encodes the stream, and the plain video below, on the GPU instead. First check that `vainfo` (package `vainfo`, with the
`intel-media-va-driver-non-free` driver) lists `VAProfileH264...: VAEntrypointEncSlice`. Then set these in `.env`, with
the number of the `render` group as `getent group render | cut -d: -f3` prints it:

```ini
COMPOSE_FILE=docker-compose.yml:docker-compose.vaapi.yml
RENDER_GID=109
```

and run `docker compose up -d --build`, which builds the player on Neko's Intel image. `make env` finds such a GPU and
fills both settings. VLC still draws the picture on the CPU.

**Plain video (HLS) for old TVs.** Some TVs cannot use WebRTC at all: LG's webOS 3 TVs (2016–2017, and monitor TVs
such as the 24TL520S) only have DTLS 1.0, and Neko requires DTLS 1.2. For them the server also offers the same screen
and sound as an ordinary HLS stream, which the TV app asks for on its own. It runs only while such a TV plays a disc
and costs about one CPU core then. The picture arrives about 5 seconds late, so DVD menus answer slowly. Nothing needs
to be set up: `docker-compose.yml` already configures it, with `NEKO_ADMIN_PASSWORD` from `.env` to start and stop it.
See "Plain video" in [docs/API.md](docs/API.md).

### DVD language

Like the settings of a DVD player, these `.env` settings take two-letter codes such as `pt`, `es` or `fr`. Empty leaves
the choice to the disc.

| Variable | What it does |
|---|---|
| `DVD_MENU_LANGUAGE` | Language of the disc's menus. Many discs have a single set of menus and pick their text from this setting, so without it they open in English even when they have your language |
| `DVD_AUDIO_LANGUAGE` | Audio track the disc starts with |
| `DVD_SUBTITLE_LANGUAGE` | Turns subtitles on in that language |

A disc's own **Languages** menu still works, and the audio and subtitle buttons of the player bar can change them during
playback.

## Library

### Covers

Looked up in this order:

1. A cover uploaded in the edit dialog (stored in `data/covers_custom`)
2. An image next to the ISO with the same name (`Matrix.iso` + `Matrix.jpg`; `.png` and `.webp` work too)
3. `cover`, `folder`, `poster` or `front` (`.jpg` / `.png` / `.webp`) in the ISO's folder, **only if the folder contains a single ISO**
4. TMDB, if `TMDB_API_KEY` is set. The file name is used for the search; `Title (1999).iso` improves matches. A disc of a TV season (a **Season** set in the editor, or `S02` / `Season 2` / `T2` in the file name) gets that season's poster instead of the series poster
5. A generated cover with the title

Covers fill their space, cropped at the edges if they are not 2:3. To show a cover whole instead, untick **Fill the space** under it in the editor: a cover that is not 2:3 (a CD-sized or landscape image, say) is then centered on a blurred, desaturated copy of itself.

To use another poster than the one picked automatically, open the editor (✎) and click **Choose online poster**. It shows the posters TMDB has for the matched title (a season's own posters first) and, below, the other titles the search finds; type another name in its search box to look further. Picking a poster from another title also takes that title's synopsis, genres and year. For a season or a film on several discs, the poster can go to all of its discs at once. A cover you uploaded, or an image next to the ISO, is still shown first.

If a disc gets no cover or the wrong one, open the editor (✎), type the name of the series, film or album in **Search online as** and click **Search again**. Add the year in parentheses to pick between titles with the same name, e.g. `Will & Grace (2017)` for the revival instead of the 1998 series (for a series, the year it first aired). A season works there too: `Will & Grace (2017) S01` gets the poster of the revival's first season. Long file names such as `Show Name Special Episode Title` are also retried automatically with shorter names (down to the series name), and a result must contain every word of a shortened name to be accepted.

Audio CD covers are shown square. The Cover Art Archive often has art only for a specific release of an album, so when the album itself has none, the releases inside it are tried too.

For audio CDs the lookup uses MusicBrainz: it tries the title with the artist from the cue sheet, then the title alone, then shorter forms (at least three words), and a shortened title must be contained in the album name.

### Titles

The title comes from the file name. If the name is generic (`VIDEO_TS.iso`, `dvd.iso`, `disc1.iso`), StreamISO uses
the folder name (when the folder holds a single ISO) and finally the volume label stored inside the ISO.

A "one folder per DVD" layout works well:

```
DVD_DIR/
├── The Matrix (1999)/
│   ├── VIDEO_TS.iso
│   └── cover.jpg
└── Concert Night.iso
```

### Editing details

Hover a disc (or focus it) to see two buttons: **✓** toggles watched (listened, for audio CDs), **✎** opens the editor.
Keyboard: **E** edits, **W** toggles watched.

Editable fields: title, sort title, year, genres, synopsis, season, disc number, watched, cover (and whether it fills its space).
Your edits override TMDB; an empty field falls back to the automatic value. **Clear edits** resets a disc.

**Sort as** puts a disc somewhere else in the A–Z order without changing the title shown: `Little Star, The` or
`Turma da Mônica 03` sorts by that, while the card still shows its title. Left empty, the disc sorts by its title.

For a TV series spread over several discs, give each disc the series name as its **Title** and fill in **Season** and
**Disc** (or name the files `Show S02 D1.iso`, which needs no editing), then sort by "Series & season". A season or disc
written in the title, the file name or the volume label (`S02 D1`, `Season 2 Disc 3`, `T1 Disco 4`, `Disc 2`) fills in
**Season** and **Disc** by itself, and the title shows the name alone (`Show`); the player shows `Show – Season 2, Disc 1`.
What you type in the editor still wins. Discs matched to
the same TV series on TMDB form one season even if their titles differ, and a revival with the same name as the
original (`Will & Grace`, 2017: set **Year** 2017) stays apart from it.

A film on several discs works the same way without a season: name the files `Titanic Disc 1.iso` and
`Titanic Disc 2.iso` (also `DVD 2`, `D2`, `CD 2` or `Disco 2 de 2`), or give each disc the same **Title** and fill in
**Disc**. The discs form one card, and TMDB is searched for the film's name without the disc number.

Edits are stored in `data/library.json` and `data/covers_custom/`. **Back up the `data/` folder.** They are tied to a
fingerprint of the ISO (volume label, creation date, size), not its path, so renaming or moving a file keeps them.
A re-ripped image of the same disc counts as a different disc.

Tip: edit from a desktop or phone. Typing with a TV remote is painful; on the TV, just browse.

## Controls

- **Library**: arrow keys move focus, OK / Enter opens the disc.
- **Player**: key presses go to VLC. Arrows navigate the DVD menu, Enter selects. A DVD plays with the control bar collapsed, so it never covers the disc's own menu: the small handle at the bottom of the screen opens it (playback shortcuts such as Space or ±10 s open it too), and collapses it again. While playing, the bar also collapses by itself after a few seconds without activity.
- **Loading screen**: while VLC starts and the stream connects, StreamISO shows its own spinner instead of Neko's connecting screen. If the stream has not started after 25 seconds the cover is lifted, so connection errors stay visible.
- **Control bar**: play/pause, previous/next chapter, back/forward 10 s, volume, menu pad, Return, **Disc menu**, audio track, subtitles, fullscreen (left out where the page cannot go fullscreen: the Android app, iPhones). The icon buttons say what they do on hover, on keyboard focus, or while a finger holds them (letting go after a hold does not press them). Click or drag the seek bar to jump. The seek bar is disabled whenever VLC reports no duration (typically in DVD menus).
- **Menu pad**: a floating pad with arrows, OK and Menu that moves in the disc's menu, as a remote does. It shows by itself for DVDs and Blu-ray discs (a Blu-ray's menus are Java programs that ignore the mouse and touch). The pad button in the bar turns it on or off (remembered in the browser), and its top edge drags it out of the way of the disc's buttons (double-click there: back to its corner). On a phone, where the bar has no room for Return and Disc menu, the pad's Menu key is the way to the disc's menu.
- **Disc menus** (DVD): StreamISO reads the disc's IFO files to learn which menus it has: the main menu, and the menus of the part playing (its own menu, chapters, audio, subtitles, angles), which many discs leave out. With more than the main menu, the **Disc menu** button lists them. The main menu is the disc's Title menu, else the menu of the part playing. During a film only that part's menus are listed, and only when it has a menu of its own: VLC calls that one first, and without it would jump inside the film instead. For a Blu-ray the list has its main menu and its pop-up menu, which both open during the film too; its program draws every other menu itself.
- **Remote / keyboard media keys**: play/pause, rewind, fast-forward, next/previous and stop work while the video has focus. Stop and the remote's Back key return to the library.
- **Back arrow** (top left) stops the disc and returns to the library; the browser's Back button does the same.
- With the page itself focused (not the video): Space or K play/pause, arrows seek and change volume, M mute, F fullscreen.

## Starting and resuming

Discs open paused. Audio CDs start by themselves as soon as the browser's audio is connected (or after 8 seconds at most). DVDs show a big **play button**: clicking it starts the disc, allows sound in the browser and hands the keyboard focus (and, if possible, control of the desktop) to the video. If Neko does not have control, the arrow keys and Enter of a remote are sent to the DVD menu directly through VLC.

StreamISO remembers where you stopped, for DVDs and for audio CDs (for CDs, the track and the time in it). Discs with a saved position show a thin progress bar and a line like *Continue at 1:23:10*; clicking the disc continues from there (5 seconds earlier). The **↺** button on a disc starts it over. Positions are saved while the player page is open, in `data/resume.json`, and cleared when a disc reaches its end. DVDs shorter than 5 minutes and the first 30 seconds (10 for CDs) are not saved.

## Audio CDs (BIN/CUE)

Put the `.cue` sheet and its `.bin` image anywhere in `CD_DIR`, for example:

```
CD_DIR/Some Album/
├── Some Album.cue
├── Some Album.bin
└── cover.jpg
```

- They show up in the library with a **CD** tag, the artist and the track count. Use the **All types** filter to show only DVDs or only CDs.
- The title, artist, year and genre come from the cue sheet (`TITLE`, `PERFORMER`, `REM DATE`, `REM GENRE`) and can be edited like any other disc. Covers follow the same rules as DVDs (an image next to the `.cue`, a cover in the folder, or one you upload). Missing covers, years and genres are looked up automatically (see below).
- **Automatic lookup**: for each CD, StreamISO searches MusicBrainz by album title and artist (an exact title match is required, so a wrong album is rarer than a missing one) and takes the year, up to three genres and the front cover from the Cover Art Archive. This runs in the background after a scan, once per album, at most one request per second, and never replaces a cover you provided or a genre written in the cue sheet. Delete the album's file in `data/meta` to look it up again.
- The player shows the cover, the track list (click a track to jump to it) and the usual control bar. **Previous** restarts the current track, and goes to the previous one if pressed within the first 3 seconds, like a CD player.
- The whole image is one continuous stream, so playback between tracks is gapless.

Supported: one image file with all tracks, every track `AUDIO` (raw 16-bit 44.1 kHz stereo, `BINARY` or `MOTOROLA`). A cue sheet that points to a single WAV, FLAC, MP3 or AIFF file also works.
Not supported yet: images split into one file per track, and mixed-mode CDs with data tracks. Skipped sheets are listed in the catalog log (`docker logs streamiso-catalog`).

The first time, the browser may block sound until you click once: StreamISO then brings Neko's play button forward, so click it.

## Blu-ray

Unprotected Blu-ray images (`.iso`, decrypted when they were made) play with their menus. Put them in `BLURAY_DIR`
(`.env`), or among the DVDs: an image is recognized as a Blu-ray by its content (UDF 2.x), and its card says **Blu-ray**.

Most Blu-ray menus are Java programs on the disc (BD-J). The player image (`neko/Dockerfile`) adds what VLC needs to
run them: libbluray's BD-J module and a Java 11 runtime (Eclipse Temurin). Java 11 on purpose: with Debian's Java 21
or 25 the disc's program starts but stops before the menu. The first `docker compose up -d --build` builds it.

What to expect:

- **Like a Blu-ray player, the disc opens with its logos and trailers,** and its menu shows after them, often a
  minute or more. Many discs do not let these be skipped. Before the first logo the disc's program takes about
  20 seconds to start on a still picture, so the player keeps its loading screen up ("Opening the Blu-ray…") until then.
- **Arrows and OK work in the menu,** from the keyboard or the remote, as in a DVD menu.
- **During the film, the bar's Disc menu button opens the disc's pop-up menu,** like the Pop-up key of a Blu-ray remote.
  Discs refuse their main menu while the film plays, but the pop-up menu usually offers the way back to it (on the
  disc tested: Main menu, Languages, Scene selections, Special features). Arrows and OK move in it; it closes by itself
  after a few seconds without a key. VLC's remote-control port has no command for it, so `neko/streamiso.lua`, a small
  VLC interface, runs it. The bar has no Return button for Blu-ray.
- **No resume.** The disc's own program picks what plays, so a saved position could not be found again: a Blu-ray
  always starts from the beginning.
- **Seeking, chapters, audio and subtitle tracks** work during the film. With menus, VLC names every track after the
  disc's first clip (often English only), so the player reads the languages of the disc's main title with
  `bd_list_titles` when it opens the disc, and the catalog names the tracks with them (the `player-info` volume).
- **BD-Live (internet extras) is off,** and the menu's BD-Live item does nothing.
- **Protected images do not play.** VLC would need the disc's AACS keys.
- **Menus vary by disc.** BD-J support in VLC 3 is incomplete, so a disc may still open without its menu or stop on a
  black screen. Checked with a Sony Pictures 3D disc (menus by Ensequence): menu, submenus, 2D/3D choice and film.

## Running on Windows

StreamISO was tested by its author on **Windows 11 with Docker Desktop (WSL 2 backend)**, using a PC browser and a phone
browser on the same Wi-Fi (WSL 3.0.3, Docker 29.9.2). The catalog is plain HTTP, but the video is WebRTC over UDP, so
`SERVER_IP` must be an address the *viewing device* can reach.

**Same PC only**

1. In `.env` set `SERVER_IP=127.0.0.1` (and your media folders with forward slashes, e.g. `DVD_DIR=D:/Media/DVDs`).
2. `docker compose up -d --build`, then open `http://localhost:8080`.

**Other devices (phone, TV) on your network**

On current Windows/WSL/Docker Desktop versions, published ports may be forwarded to `localhost` only, so the PC's LAN IP
refuses connections (a sign of it: `netstat -ano | findstr LISTENING` shows nothing on port 8080, yet `localhost:8080` works).
What worked:

1. In `%UserProfile%\.wslconfig` (create it if missing) set:

   ```ini
   [wsl2]
   networkingMode=mirrored
   ```

2. In PowerShell **as administrator**, allow inbound traffic to WSL in the Hyper-V firewall (`{40E0AC32-...}` is the fixed
   ID of WSL, see [Microsoft's documentation](https://learn.microsoft.com/windows/security/operating-system-security/network-security/windows-firewall/hyper-v-firewall)),
   and open the StreamISO ports in the Windows firewall (the network must be marked **Private**):

   ```powershell
   Set-NetFirewallHyperVVMSetting -Name '{40E0AC32-46A5-438A-A0B2-2B479E8F2E90}' -DefaultInboundAction Allow
   New-NetFirewallRule -DisplayName "StreamISO TCP" -Direction Inbound -Protocol TCP -LocalPort 8080,8081 -Action Allow -Profile Private
   New-NetFirewallRule -DisplayName "StreamISO UDP" -Direction Inbound -Protocol UDP -LocalPort 52000-52100 -Action Allow -Profile Private
   ```

3. Run `wsl --shutdown`, quit Docker Desktop from the tray icon and start it again.
4. In `.env` set `SERVER_IP` to the PC's IPv4 address on your network (`ipconfig`, the adapter with a default gateway),
   then `docker compose up -d --force-recreate`.
5. Open `http://<that-ip>:8080` on the phone. A guest Wi-Fi with client isolation will not work.

Give the PC a fixed IP in your router, otherwise `SERVER_IP` goes stale when the address changes.

**Docker inside WSL (without Docker Desktop)**: the same mirrored-networking steps apply; media folders then live under
`/mnt/d/...`. In the default NAT mode this setup only works from the same PC, using the WSL IP (`hostname -I`) as `SERVER_IP`.

## Apps

Any browser works, but these apps add what a browser tab cannot (the remote's keys, full screen, a screen that stays on):

| App | Repository | Server setting |
|---|---|---|
| Android phones | [streamiso-android](https://github.com/rubinhos/streamiso-android) | none |
| Samsung TVs (Tizen) | [streamiso-tizen](https://github.com/rubinhos/streamiso-tizen) | `API_KEY` |
| LG TVs (webOS) | [streamiso-webos](https://github.com/rubinhos/streamiso-webos) | `API_KEY` |

The TV apps run from a packaged page, which the API only answers when it carries `API_KEY` (see
[`docs/API.md`](docs/API.md#who-may-call-the-api)): set it in `.env` and type the same key in the app's Settings. Each
app also takes a second address for the same server, such as its [Tailscale](#watching-from-another-network-tailscale)
address, used when the first one does not answer, or always if you choose it.

## Watching from another network (Tailscale)

StreamISO has no login of its own, so to watch away from home put it behind [Tailscale](https://tailscale.com) (a
private VPN between your own devices) instead of opening ports on the router.

1. Install Tailscale on the server and on the device you will watch on, and sign both into the same account. On a
   Windows server use the Tailscale app for Windows: with the [mirrored networking](#running-on-windows) set up above,
   the ports Docker publishes are reachable on the Tailscale address too.
2. Find the server's Tailscale IP: `tailscale ip -4` (it starts with `100.` and does not change).
3. In `.env`, add it to `SERVER_IP` after the LAN IP, separated by a **comma**, so devices at home keep working:

   ```ini
   SERVER_IP=192.168.0.10,100.101.102.103
   ```

   Neko offers the video on every address listed and each viewer uses the one it can reach. Then
   `docker compose up -d --force-recreate`.
4. On Windows, allow the StreamISO ports on the Tailscale adapter too (PowerShell as administrator), since the rules
   above only cover the **Private** profile:

   ```powershell
   New-NetFirewallRule -DisplayName "StreamISO TCP (Tailscale)" -Direction Inbound -Protocol TCP -LocalPort 8080,8081 -InterfaceAlias Tailscale -Action Allow
   New-NetFirewallRule -DisplayName "StreamISO UDP (Tailscale)" -Direction Inbound -Protocol UDP -LocalPort 52000-52100 -InterfaceAlias Tailscale -Action Allow
   ```

5. On the remote device, open `http://<tailscale-ip>:8080`. The player link follows the address you opened.
6. In the [apps](#apps), keep the home address as the first one and type the Tailscale address
   (`100.101.102.103:8080`) as the **second address**. With **Automatic**, the app tries the home address and moves
   to the Tailscale one when it does not answer, so the same settings work at home and away. A TV that stays at home
   does not need it.

The phone or TV needs the Tailscale app turned on while away. A device with Tailscale on can also use the Tailscale
address at home; it then goes through the VPN, which works but may be slower than the home network.

Away from home, the server's upload speed is the limit: a Blu-ray uses `BLURAY_BITRATE` (8000 kbit/s by default) and a
DVD `STREAM_BITRATE`. Lower them in `.env` if the picture stalls. `tailscale status` shows whether the connection is
`direct` or goes through a relay, which is slower.

## Troubleshooting

**The player page opens but there is no video ("video connection failed").** WebRTC UDP is not getting through.
Check `SERVER_IP` (it must be the address you use in the browser) and that UDP 52000-52100 is reachable. See the WSL2 notes above.
From another network, the server's Tailscale IP must be in `SERVER_IP` (see [Tailscale](#watching-from-another-network-tailscale)).

**A CD does not appear in the library.** The cue sheet was skipped: `docker logs streamiso-catalog` says why (missing image file, data tracks, one file per track).

**Black screen / disc does not open.**

```bash
docker exec streamiso-neko cat /var/log/neko/streamiso-launcher.log
```

**The video is small in the middle of the screen.** VLC is not going fullscreen, which usually means the window manager did not
start: `docker exec streamiso-neko cat /var/log/neko/openbox.log`.

**The control bar shows but nothing responds / "Player not ready".** The catalog could not reach VLC's remote-control port.
Check that VLC is running (`docker exec streamiso-neko pgrep -a vlc`) and that the launcher log shows the disc opening.

**The Disc menu button does nothing.** VLC did not accept the `key-disc-menu` action; open an issue with your VLC version.

**Media keys do nothing, or the open control bar collapses while the mouse moves over the video.** The page of the Neko
container is patched at start-up with a small script (`neko/patch-neko.sh`, `neko/neko-inject.html`) that reports mouse and
key activity. Check `docker exec streamiso-neko cat /var/log/neko/streamiso-patch.log`. The handle at the bottom of the
page always opens the bar.

**Neko's own buttons (resolution, clipboard, picture-in-picture) show up.** StreamISO opens Neko with `cast=1`, which hides them.
If you use `NEKO_PUBLIC_URL` with a custom front page, make sure the parameter is not stripped.

**The Neko version.** `neko/Dockerfile` pins `ghcr.io/m1k1o/neko/vlc` to the release StreamISO was tested with
(3.2.0), because `neko/neko-inject.html` adjusts the inside of Neko's page. To try another one, set `NEKO_IMAGE` in
`.env` and check the disc menus, the remote's keys and the start button.

**The screen went black during a disc.** If VLC crashes, the launcher opens the disc again (paused: press play), up to
three times in a row. `docker exec streamiso-neko cat /var/log/neko/streamiso-launcher.log` says why it ended.

**`neko/vlc.conf` does not take effect.** It replaces the image's own file. Compare with the original:

```bash
docker run --rm --entrypoint cat ghcr.io/m1k1o/neko/vlc:3.2.0 /etc/neko/supervisord/vlc.conf
```

**Commercial DVD has no menu or fails to read.** Discs protected with CSS need `libdvdcss`, which is **not** included in the
image. Whether you may use it depends on your country. Unprotected images work out of the box.

## Limitations and security

- There is no login and the player password travels in a URL. **Use it only on a trusted local network or behind a VPN such as Tailscale. Do not expose it to the internet.**
- VLC's remote-control port (4212) has no authentication. It is not published by the compose file; keep it that way.
- Anyone who can reach the catalog can edit metadata and start or stop playback. Other websites cannot: the API
  refuses requests from pages on other origins unless they carry `API_KEY`, and requests that name the server by a
  public name it was not given in `ALLOWED_HOSTS`, which a website could point at it (DNS rebinding). See
  [`docs/API.md`](docs/API.md#who-may-call-the-api).
- Change `NEKO_PASSWORD` and `NEKO_ADMIN_PASSWORD` from their defaults: port 8081 (the player) is reachable by anyone
  on the network, and the player password is all it asks for.
- One viewing session at a time. The server encodes video live, so CPU use grows with resolution.

## Roadmap

- Optional login
- More automated tests (playback, the VLC client)
- Multiple simultaneous sessions (one player container per session)
- Cover from the DVD menu frame when no image exists
- CD images split into one file per track

## Project layout

```
streamiso/
├── docker-compose.yml     the two services (catalog, neko)
├── docker-compose.vp8.yml    override: VP8 instead of H.264
├── docker-compose.vaapi.yml  override: H.264 encoded on an Intel GPU
├── .env.example           configuration template
├── Makefile               make env: asks for the settings and writes .env
├── catalog/               the library service (Go, see catalog/README.md)
│   ├── cmd/catalog/       start-up: puts the pieces together
│   ├── internal/domain/   the rules: titles, seasons, genres, edits, CD tracks
│   ├── internal/app/      the use cases: catalog, library, metadata, playback
│   ├── internal/ports/    the interfaces the use cases need
│   ├── internal/adapters/ files, ISO/CUE scanning, VLC, TMDB, MusicBrainz, Neko
│   └── internal/httpapi/  the HTTP API, which also serves the web page
├── web/                   the web page (TypeScript + Preact, see web/README.md)
│   ├── src/library/       the library: cards, seasons, filters, editor, poster picker
│   ├── src/player/        the player: stream, controls, CD view
│   ├── src/shared/        the API client and its types
│   └── public/            icons, logo, web app manifest
├── neko/                  runs inside the Neko container
│   ├── Dockerfile         Neko's VLC image (pinned release) plus Java for Blu-ray menus
│   ├── launcher.sh        opens the chosen disc in VLC, and again if VLC crashes
│   ├── streamiso.lua      VLC interface for the disc menus the remote-control port cannot open
│   ├── neko-inject.html   small script that reports activity to the player page
│   ├── patch-neko.sh      applies that script at container start
│   └── vlc.conf           supervisor config that replaces the stock VLC startup
├── docs/API.md            the HTTP API, and who may call it
├── .github/workflows/     CI: the catalog's and the web page's checks, the compose files and the images
└── assets/                logo files and screenshots
```

## Contributing

Contributions are welcome, from typo fixes to new features. Since the code was written by an AI assistant, careful
review, bug reports and tests are especially valuable.

- Open an issue first for anything big, so the direction can be agreed.
- By contributing you agree that your work is released under the Apache License 2.0.
- Keep it simple: plain files, no database, and nothing to install besides Docker.
- Describe how you tested the change (which disc type, which browser or TV).

## License

StreamISO is released under the [Apache License 2.0](LICENSE). You may use, modify and distribute it, including commercially,
as long as you keep the copyright notice and the [`NOTICE`](NOTICE) file and state any changes you made. Contributions you
submit are licensed under the same terms (section 5 of the license).

Third-party components keep their own licenses: Neko is Apache-2.0, and VLC and libdvdnav (GPL) run in a separate container
that StreamISO only talks to over the network, so they are not part of this project's code.

## Credits

- Built by Rubens ([@rubinhos](https://github.com/rubinhos)) in conversation with [Claude](https://claude.ai) (Anthropic), which wrote the code.
- The StreamISO icon is original artwork released with this project.
- [Neko](https://github.com/m1k1o/neko) (virtual browser / WebRTC streaming, Apache-2.0) and [VLC](https://www.videolan.org/vlc/) with libdvdnav
- Album data from [MusicBrainz](https://musicbrainz.org) and covers from the [Cover Art Archive](https://coverartarchive.org).
- This product uses the TMDB API but is not endorsed or certified by TMDB.

"StreamISO" is not affiliated with Stremio.
