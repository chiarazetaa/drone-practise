<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import DroneList from './components/DroneList.vue'
import type { Drone } from './types'

const drones = ref<Drone[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const selectedId = ref<string | null>(null)
const commandLoading = ref(false)
const commandMessage = ref<string | null>(null)
const commandError = ref<string | null>(null)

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

async function sendCommand(command: string) {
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
    <DroneList :drones="drones" @select="onSelect" />
    <div v-if="selectedDrone">
      <p>Selected: {{ selectedDrone.name }}</p>
      <button :disabled="commandLoading" @click="sendCommand('return_home')">
        Return home
      </button>
      <p v-if="commandMessage">{{ commandMessage }}</p>
      <p v-if="commandError">Error: {{ commandError }}</p>
    </div>
  </template>
</template>