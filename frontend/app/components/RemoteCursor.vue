<script setup lang="ts">
import type { Peer } from '~/types/presence'

// Someone else's mouse pointer (a paw in their color) with their name. It sits in canvas coordinates but keeps
// its size on screen, so it is scaled back against the zoom.
defineProps<{ peer: Peer; scale: number }>()
</script>

<template>
  <div
    v-if="peer.cursor"
    class="pointer-events-none absolute left-0 top-0 flex origin-top-left items-start transition-transform duration-75"
    :style="{ transform: `translate(${peer.cursor.x}px, ${peer.cursor.y}px) scale(${1 / scale})` }"
  >
    <!-- A paw, tilted like a pointer. The margin puts the tip of its top toe on the exact spot. -->
    <svg width="24" height="24" viewBox="-2 -1 26 26" class="-ml-2.5 -mt-[3px] drop-shadow" :fill="peerColor(peer.user.id)" stroke="white" stroke-width="1">
      <g transform="rotate(-25 12 14)">
        <path d="M12 11c-3.5 0-6.5 3.2-6.5 6 0 2 1.6 3 3.3 3 1.3 0 2.1-.7 3.2-.7s1.9.7 3.2.7c1.7 0 3.3-1 3.3-3 0-2.8-3-6-6.5-6z" />
        <ellipse cx="5.5" cy="10.5" rx="1.9" ry="2.4" transform="rotate(-20 5.5 10.5)" />
        <ellipse cx="9.3" cy="6.5" rx="2" ry="2.6" />
        <ellipse cx="14.7" cy="6.5" rx="2" ry="2.6" />
        <ellipse cx="18.5" cy="10.5" rx="1.9" ry="2.4" transform="rotate(20 18.5 10.5)" />
      </g>
    </svg>
    <span class="mt-3 whitespace-nowrap rounded px-1.5 py-0.5 text-xs font-medium text-white" :style="{ background: peerColor(peer.user.id) }">
      {{ peer.user.name }}
    </span>
  </div>
</template>
