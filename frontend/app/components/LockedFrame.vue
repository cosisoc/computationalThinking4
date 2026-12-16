<script setup lang="ts">
import type { Rect } from '~/types/canvas-object'
import type { Peer } from '~/types/presence'

// Lies over an object someone else has selected: their color and name show who has it,
// and it catches every click, so nobody else can grab or edit the object meanwhile.
defineProps<{ rect: Rect; peer: Peer }>()
</script>

<template>
  <div
    class="absolute"
    :style="{
      left: `${rect.x}px`,
      top: `${rect.y}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
      outline: `2px solid ${peerColor(peer.user.id)}`,
    }"
  >
    <span class="absolute bottom-full left-0 mb-1 whitespace-nowrap rounded px-1.5 py-0.5 text-xs font-medium text-white" :style="{ background: peerColor(peer.user.id) }">
      {{ peer.user.name }}
    </span>
  </div>
</template>
