<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Drone } from '../types'

const props = defineProps<{ drones: Drone[] }>()

const query = ref('')

const filteredDrones = computed(() =>
  props.drones.filter((drone) =>
    drone.name.toLowerCase().includes(query.value.trim().toLowerCase())
  )
)

const emit = defineEmits<{ select: [id: string] }>()
</script>

<template>
  <input v-model="query" placeholder="Search drones" />

  <ul v-if="filteredDrones.length > 0">
    <li v-for="drone in filteredDrones" :key="drone.id" @click="emit('select', drone.id)">
      {{ drone.name }}: {{ drone.battery }}%
      <span v-if="!drone.online">(offline)</span>
    </li>
  </ul>
  <p v-else>No drones found</p>
</template>