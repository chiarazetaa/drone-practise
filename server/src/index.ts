import express from 'express'

interface Drone {
  id: string
  name: string
  battery: number
  online: boolean
  location: string
}

enum Commands {
  takeoff = "takeoff", 
  land = "land", 
  return_home = "return_home"
}

const drones: Drone[] = [
  { id: '1', name: 'Falcon', battery: 82, online: true, location: 'balcony' },
  { id: '2', name: 'Heron', battery: 15, online: false, location: 'warehouse' },
  { id: '3', name: 'Kite', battery: 56, online: true, location: 'garden' },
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

const COMMAND_VALUES: string[] = Object.values(Commands)


function isCommand(value: string) {
  return typeof value === 'string' && COMMAND_VALUES.includes(value)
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

app.post('/api/drones/', (req, res) => {
  const { id, name, battery, online, location } = req.body ?? {}

  if (
    id === undefined || !name || battery === undefined ||
    typeof online !== 'boolean' || !location
  ) {
    res.status(400).json({ error: 'one or more fields missing or invalid' })
    return
  }

  if (drones.some((d) => d.id === id)) {
    res.status(409).json({ error: 'id must be unique' })
    return
  }
  if (drones.some((d) => d.name === name)) {
    res.status(409).json({ error: 'name must be unique' })
    return
  }

  drones.push({ id, name, battery, online, location })
  res.status(201).json({ status: 'added', droneId: id })
})

app.patch('/api/drones/:id', (req, res) => {
  const drone = drones.find((d) => d.id === req.params.id)
  if (!drone) {
    res.status(404).json({ error: 'Drone not found' })
    return
  }

  drone.name = req.body.name

  res.json({ status: 'renamed', newName: drone.name })
})

app.delete('/api/drones/:id', (req, res) => {
  const droneIndex = drones.findIndex((d) => d.id === req.params.id)
  if (droneIndex < 0) {
    res.status(404).json({ error: 'Drone not found' })
    return
  }

  drones.splice(droneIndex, 1)
  
  res.json({ status: 'removed' })
})

const PORT = 3000
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})