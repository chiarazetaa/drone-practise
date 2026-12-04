import express from 'express'

interface Drone {
  id: string
  name: string
  battery: number
  online: boolean
}

const drones: Drone[] = [
  { id: '1', name: 'Falcon', battery: 82, online: true },
  { id: '2', name: 'Heron', battery: 15, online: false },
  { id: '3', name: 'Kite', battery: 56, online: true },
]

const app = express()
app.use(express.json())

app.get('/api/drones', (_req, res) => {
  res.json(drones)
})

app.get('/api/drones/:id', (req, res) => {
  const drone = drones.find((d) => d.id === req.params.id)

  if (!drone) {
    res.status(404).json({ error: 'Drone not found' })
    return
  }

  res.json(drone)
})

const ALLOWED_COMMANDS = ['takeoff', 'land', 'return_home'] as const
type Command = (typeof ALLOWED_COMMANDS)[number]

function isCommand(value: unknown): value is Command {
  return (
    typeof value === 'string' &&
    (ALLOWED_COMMANDS as readonly string[]).includes(value)
  )
}

app.post('/api/drones/:id/command', (req, res) => {
  const drone = drones.find((d) => d.id === req.params.id)
  if (!drone) {
    res.status(404).json({ error: 'Drone not found' })
    return
  }

  const command = req.body?.command
  if (!isCommand(command)) {
    res.status(400).json({ error: 'Invalid command' })
    return
  }

  if (!drone.online) {
    res.status(409).json({ error: 'Drone is offline' })
    return
  }

  res.json({ status: 'accepted', droneId: drone.id, command })
})

const PORT = 3000
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})