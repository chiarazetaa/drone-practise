<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Drone } from '../types'

const props = defineProps<{
  drones: Drone[];
  editClickHandler: (id: string, newName: string) => void;
  deleteClickHandler: (id: string) => void;
}>()

const query = ref('')
const editingId = ref<string | null>(null)
const newName = ref('')

const filteredDrones = computed(() =>
  props.drones.filter((drone) =>
    drone.name.toLowerCase().includes(query.value.trim().toLowerCase())
  )
)

const emit = defineEmits<{ select: [id: string] }>()

function startEdit(drone: Drone) {
  editingId.value = drone.id
  newName.value = drone.name
}

function cancelEdit() {
  editingId.value = null
}

function saveEdit(id: string) {
  props.editClickHandler(id, newName.value)
  editingId.value = null
}
</script>

<template>
  <input v-model="query" placeholder="Search drones" />

  <ul v-if="filteredDrones.length > 0">
    <li v-for="drone in filteredDrones" :key="drone.id" @click="emit('select', drone.id)">
      <template v-if="editingId === drone.id">
        <input v-model="newName" placeholder="New name" @click.stop />
        <button @click.stop="saveEdit(drone.id)">Save</button>
        <button @click.stop="cancelEdit">Cancel</button>
      </template>
      <template v-else>
        {{ drone.name }}: {{ drone.battery }}% - {{ drone.location }}
        <span v-if="!drone.online">(offline)</span>
        <button @click.stop="startEdit(drone)">Edit</button>
      </template>
      <button @click.stop="deleteClickHandler(drone.id)">Delete</button>
    </li>
  </ul>
  <p v-else>No drones found</p>
</template>