# Multi-Step Flow App

Expo (React Native) onboarding flow with **local + server progress**, **conditional steps**, and a small **Node.js** backend.

---

## Prerequisites

- **Node.js** 18+ (LTS recommended)
- **npm**
- For mobile: **Expo Go** app on your phone, or **Android Studio** / **Xcode** emulator

---

## 1. Install dependencies

From the project root:

```bash
cd MultiStepFlowApp
npm install
```

---

## 2. Run the backend (Node.js)

The API listens on **port 3001** by default (`backend/config/constants.js`).

```bash
npm run backend
```

You should see logs that the server started (e.g. `http://localhost:3001`).

### Progress API (used by the app)

| Method | URL | Purpose |
|--------|-----|--------|
| `POST` | `http://<host>:3001/progress` | Save flow state (`{ clientId, progress }`) |
| `GET` | `http://<host>:3001/progress?clientId=<id>` | Load saved flow state |

Legacy routes also exist under `/api/v1/progress`.

### Where server data is saved

- File: **`data/flow-sessions.json`** (created automatically)
- One object per `clientId` (the app generates and stores an id on the device)

---

## 3. Run the Expo app (frontend)

Open a **second** terminal (keep the backend running in the first).

```bash
npm start
```

Then:

- Press **`a`** for Android emulator  
- Press **`i`** for iOS simulator  
- Press **`w`** for web  
- Or scan the QR code with **Expo Go** (Android / iOS)

---

## 4. Connect the app to the backend (important)

The app calls:

```text
<EXPO_PUBLIC_API_URL>/progress
```

If `EXPO_PUBLIC_API_URL` is **not** set, defaults are:

| Platform | Default base URL |
|----------|------------------|
| Android emulator | `http://10.0.2.2:3001` |
| iOS simulator / Web | `http://localhost:3001` |

### Physical phone + Expo Go

`localhost` on the phone is **the phone itself**, not your PC. Create a **`.env`** in the project root:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.XXX:3001
```

Replace `192.168.1.XXX` with your computer’s **LAN IP** (same Wi‑Fi as the phone). Windows: `ipconfig` → IPv4 address.

Restart Expo after changing `.env` (`Ctrl+C`, then `npm start`).

Reference: `.env.example` (server-related vars; add `EXPO_PUBLIC_API_URL` for the app as above).

---

## 5. Quick verification

1. **Backend:** browser → `http://localhost:3001/health` → JSON “healthy”  
2. **App:** complete a step → wait a moment → open `data/flow-sessions.json` → you should see a key like `client_...` with `currentStepId` and `answers`  
3. **Resume:** kill the app and reopen → same step / answers should return (AsyncStorage + server when reachable)

If the server is unreachable, the app still works **offline** using local storage; a small **Retry** line may appear for server sync.

---

## 6. NPM scripts (summary)

| Script | Command |
|--------|---------|
| Start Expo | `npm start` |
| Android | `npm run android` |
| iOS | `npm run ios` |
| Web | `npm run web` |
| Backend | `npm run backend` |

---

## 7. Project layout (short)

| Path | Role |
|------|------|
| `App.js` | Main UI, navigation, persistence hooks |
| `src/flow.js` | Steps, validation, conditional nutrition step |
| `src/api.js` | `GET` / `POST` `/progress` |
| `src/storage.js` | AsyncStorage: progress + `clientId` |
| `server.js` | Starts backend (`backend/index.js`) |
| `backend/` | Express app, `FlowSessionController`, routes |

---

## 8. Common issues

| Problem | What to check |
|---------|----------------|
| App shows sync retry / server file empty | Backend running? Correct `EXPO_PUBLIC_API_URL` on a real device? Firewall allowing port **3001**? |
| `flow-sessions.json` only has `test-client` | That was likely manual/API test data; the app uses `client_...` keys when sync succeeds |
| Metro / Expo errors after `git pull` | `npm install` again |

---

## License

Private project (`package.json`).
