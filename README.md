# CyanCast

----------

CyanCast 📻 is a personal project for finding and playing web radios. Initially designed for **Raspberry Pi 5** audio project with Bluetooth audio, it has evolved with containerized microservices architecture.

## 🚀 Architecture and Technologies

The application separates the web UI, audio player, and bookmark storage into services managed by `docker-compose`:

1.  **Web App (`cyancast_app`)**:
    *   **Next.js 14** (App Router). Serving the search Frontend and the Premium Glassmorphism interface with the modern "Mesh Gradient".
    *   **React Server Actions**: Used as a protected communication bridge.
    *   Configured to build instantly and serve the interface in **production mode**, delivering extreme performance on port `3000`.

2.  **Audio Player (`cyancast_player`)**:
    *   **Headless** container running entirely on `debian:bookworm-slim` (Compatible with x86_64 Desktop processors or ARM64 Raspberry Pi).
    *   The audio engine is `mpv` configured to receive commands directly from a pure UNIX socket (`/tmp/mpv/socket/mpv.sock`).
    *   Direct connection to the Host's PulseAudio (The audio is played on the host machine, fully supporting local Bluetooth outputs).

3.  **Bookmarks database (`cyancast_bookmarks_db`)**:
    *   A small Python HTTP service stores favourite station details in SQLite.
    *   The database lives in the persistent `bookmarks_data` Docker volume, so it remains available across devices and container rebuilds.
    *   The Next.js app proxies bookmark requests to this service; no database port is exposed publicly.

---

## 🎧 Setup and How to Run

### Option 1: Desktop / Linux with PulseAudio (or PipeWire-Pulse)

1. If your host user `UID`/`GID` is not `1001` (or if you cloned as `root`), copy `.env.example` to `.env` and set your user IDs so the containers have write permissions on `./web` and `./data`:
   ```bash
   cp .env.example .env
   # Set UID, GID, and XDG_RUNTIME_DIR in .env (e.g. UID=$(id -u), GID=$(id -g))
   ```

2. Spin up the stack:
   ```bash
   docker compose up -d --build
   ```

### Option 2: Headless Raspberry Pi / DietPi with Bluetooth Audio (BlueALSA)

On minimal headless systems without PulseAudio, you can route `cyancast_player` directly to the host's BlueALSA daemon:

1. **Host prerequisites**: ensure `bluez-alsa-utils` is installed, your Bluetooth speaker is paired/connected, and your user belongs to the `audio` group (check its GID with `getent group audio`, typically `29`).
2. **Create `.env`** from `.env.example` with your `UID`, `GID` (`id -u` / `id -g`), and `MPV_EXTRA_ARGS` (omitting `DEV=` lets BlueALSA automatically use whichever A2DP device is currently connected):
   ```env
   UID=<your-uid>
   GID=<your-gid>
   MPV_EXTRA_ARGS=--ao=alsa --audio-device=alsa/bluealsa:PROFILE=a2dp
   ```
3. **Create a local `docker-compose.override.yml`** (ignored by Git) to pass the host D-Bus socket and `audio` group GID (from `getent group audio`) to `player`:
   ```yaml
   services:
     player:
       group_add:
         - "<host-audio-gid>"
       volumes:
         - /run/dbus/system_bus_socket:/run/dbus/system_bus_socket
   ```
4. **Build and start**:
   ```bash
   docker compose up -d --build
   ```

The `app` container will spin up, execute the Next.js `build`, and make the web interface available at:
`http://YOUR_IP_OR_LOCALHOST:3000`

---

## 📡 Clean and Continuous Communication

CyanCast's key differentiator is that the Web App tab does not internally handle the streaming data. Next.js forwards the radio link via **Socket (IPC)** (stored in the Docker volume) to the neighbor container (`player`). This means closing your phone browser, switching tabs, or turning off your screen will not stop your radio.

Additionally, the system implements "Load More" pagination with the Radio-Browser API backend and maintains seamless interface state management through Next.js. The pause functionality utilizes the `set_property` command to temporarily suspend the player, conserving bandwidth while preserving the active radio station in the UI.

---

## 🔀 Output Mode Switching

A key feature of CyanCast is the ability to switch between server-side and client-side audio output modes:

- **Server Mode**: Audio is processed and played through the MPV player container, providing consistent performance and better resource utilization on the host system.
- **Client Mode**: Audio is streamed and played directly in the browser, offering better compatibility with various audio formats and potentially lower latency.

Users can toggle between these modes using the toggle button in the interface. The preference is saved to localStorage for future sessions.

---

## 📝 Note

This project was created for personal exploration and Home Lab use only.

---

## 📄 License

Copyright (c) 2026 Alex Mendes

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](https://www.gnu.org/licenses/gpl-3.0.html)

