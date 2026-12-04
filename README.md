# Drone Practice

A small full-stack practice app for managing a fleet of drones. A Vue 3 + TypeScript frontend talks to a Node.js + Express + TypeScript backend.

## Features

- List drones with battery level, location and online/offline status
- Search drones by name (case-insensitive)
- Select a drone and send it a command (`takeoff`, `land`, `return_home`)
- Create, rename and delete drones
- Loading, error and retry states in the UI
- Input validation and meaningful HTTP status codes on the API

## Tech stack

- **Frontend:** Vue 3 (`<script setup>`), TypeScript, Vite
- **Backend:** Node.js, Express, TypeScript, `tsx` for development

## Project structure

```
drone-practise/
├── src/                 # Vue frontend
│   ├── components/
│   │   └── DroneList.vue
│   ├── App.vue
│   ├── main.ts
│   └── types.ts
├── server/              # Express backend (its own package.json)
│   └── src/index.ts
├── vite.config.ts       # Dev server, proxies /api to the backend
└── package.json
```

The frontend and backend are two separate packages, each with its own `package.json` and `node_modules`.

## Getting started

Requires a recent Node.js (22 or newer recommended).

Install dependencies in **both** folders:

```bash
# project root (frontend)
npm install

# backend
cd server
npm install
```

Run both servers, each in its own terminal.

**Terminal 1: backend** (http://localhost:3000)

```bash
cd server
npm run dev
```

**Terminal 2: frontend** (http://localhost:5173)

```bash
npm run dev
```

Open http://localhost:5173. The Vite dev server forwards every `/api/*` request to the backend on port 3000, so no CORS configuration is needed.

## API

Base URL: `http://localhost:3000/api`

| Method | Path | Description | Success | Errors |
|---|---|---|---|---|
| GET | `/drones` | List all drones | 200 | |
| GET | `/drones/:id` | Get one drone | 200 | 404 |
| POST | `/drones` | Create a drone | 201 | 400 |
| PATCH | `/drones/:id` | Rename a drone | 200 | 400, 404 |
| DELETE | `/drones/:id` | Delete a drone | 204 | 404 |
| POST | `/drones/:id/command` | Send a command | 200 | 400, 404, 409 |

### Drone

```json
{
  "id": "1",
  "name": "Falcon",
  "battery": 82,
  "online": true,
  "location": "Zurich"
}
```

### Send a command

```bash
curl -i -X POST http://localhost:3000/api/drones/1/command \
  -H "Content-Type: application/json" \
  -d '{"command":"return_home"}'
```

Allowed commands: `takeoff`, `land`, `return_home`.

Checks run in this order:

1. Drone exists, otherwise **404** `{ "error": "Drone not found" }`
2. Command is valid, otherwise **400** `{ "error": "Invalid command" }`
3. Drone is online, otherwise **409** `{ "error": "Drone is offline" }`

On success: `{ "status": "accepted", "droneId": "1", "command": "return_home" }`

## Notes and limitations

- **Data is stored in memory** in `server/src/index.ts`. Changes are lost when the server restarts, which also happens every time you save a backend file while `tsx watch` is running.
- Commands are only *accepted*. They are not sent to a real device.
- There is no authentication or role handling.
- There are no automated tests yet.

## Ideas for next steps

- Persist data in a database such as PostgreSQL
- Send commands to devices over MQTT and confirm them through the device's reported state
- Add authentication and per-action roles (viewer, operator, admin)
- Add live status updates over WebSockets
- Version the API (`/api/v1`)
- Add tests for the API routes