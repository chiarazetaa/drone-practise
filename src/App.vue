<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import DroneList from './components/DroneList.vue'
import { Commands, type Drone } from './types'

const drones = ref<Drone[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const selectedId = ref<string | null>(null)
const commandLoading = ref(false)
const commandMessage = ref<string | null>(null)
const commandError = ref<string | null>(null)
const createError = ref<string | null>(null)
const deleteError = ref<string | null>(null)
const editError = ref<string | null>(null)

const selectedDrone = computed(() =>
  drones.value.find((drone) => drone.id === selectedId.value)
)

async function loadDrones() {
  loading.value = true
  error.value = null
  try {
    const response = await fetch('/api/drones')
    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`)
    }
    drones.value = await response.json()
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Unknown error'
  } finally {
    loading.value = false
  }
}

async function sendCommand(command: Commands) {
  if (!selectedDrone.value) return

  commandLoading.value = true
  commandMessage.value = null
  commandError.value = null

  try {
    const response = await fetch(
      `/api/drones/${selectedDrone.value.id}/command`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command }),
      }
    )
    const data = await response.json()
    if (!response.ok) {
      throw new Error(data.error ?? `Server responded with ${response.status}`)
    }
    commandMessage.value = `${command} accepted for ${selectedDrone.value.name}`
  } catch (e) {
    commandError.value = e instanceof Error ? e.message : 'Unknown error'
  } finally {
    commandLoading.value = false
  }
}

function onSelect(id: string) {
  selectedId.value = id
  commandMessage.value = null
  commandError.value = null
}

function onReset() {
  selectedId.value = null
}

async function onCreate() {
  createError.value = null
  try {
    const response = await fetch('/api/drones/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: 67,
        name: 'Black Widow',
        battery: '67%',
        online: true,
        location: 'at customer',
      }),
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(data.error ?? `Server responded with ${response.status}`)
    }
    await loadDrones()
  } catch (e) {
    createError.value = e instanceof Error ? e.message : 'Unknown error'
  }
}

async function onEdit(id: string, newName: string) {
  createError.value = null
  try {
    const response = await fetch('/api/drones/' + id, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName }),
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(data.error ?? `Server responded with ${response.status}`)
    }
    await loadDrones()
  } catch (e) {
    createError.value = e instanceof Error ? e.message : 'Unknown error'
  }
}

async function onDelete(id: string) {
  deleteError.value = null
  try {
    const response = await fetch('/api/drones/' + id, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(data.error ?? `Server responded with ${response.status}`)
    }
    await loadDrones()
  } catch (e) {
    deleteError.value = e instanceof Error ? e.message : 'Unknown error'
  }
}

onMounted(loadDrones)
</script>

<template>
  <h1>Drone fleet</h1>

  <p v-if="loading">Loading...</p>
  <div v-else-if="error">
    <p>Could not load drones: {{ error }}</p>
    <button @click="loadDrones">Retry</button>
  </div>
  <template v-else>
    <DroneList :drones="drones" :editClickHandler="onEdit" :deleteClickHandler="onDelete" @select="onSelect" />
    <button @click="onCreate()">New drone</button>
    <p v-if="createError">Error: {{ createError }}</p>
    <p v-if="editError">Error: {{ editError }}</p>
    <p v-if="deleteError">Error: {{ deleteError }}</p>
    <div v-if="selectedDrone">
      <p>Selected: {{ selectedDrone.name }}</p>
      <button :disabled="!selectedDrone" @click="onReset()">Reset selection</button>
      <button :disabled="commandLoading" @click="sendCommand(Commands.return_home)">Return home</button>
      <p v-if="commandMessage">{{ commandMessage }}</p>
      <p v-if="commandError">Error: {{ commandError }}</p>
    </div>
  </template>
</template>