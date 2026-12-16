<script setup lang="ts">
import { ContextMenuContent, ContextMenuItem, ContextMenuPortal, ContextMenuRoot, ContextMenuTrigger } from 'reka-ui'

// Right-click menu around a sticky note, which comes in via the default slot.
// disabled: the browser shows its own menu instead, e.g. for copy and paste while editing.
defineProps<{ disabled: boolean; hasText: boolean }>()
const emit = defineEmits<{ summarize: [] }>()
</script>

<template>
  <ContextMenuRoot>
    <ContextMenuTrigger as-child :disabled="disabled">
      <slot />
    </ContextMenuTrigger>
    <ContextMenuPortal>
      <ContextMenuContent class="z-20 min-w-40 rounded-xl border bg-white p-1 shadow-lg">
        <ContextMenuItem
          :disabled="!hasText"
          class="cursor-pointer rounded-lg px-3 py-1.5 text-sm outline-none data-highlighted:bg-muted data-disabled:cursor-default data-disabled:opacity-50"
          @select="emit('summarize')"
        >
          Zusammenfassen
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenuPortal>
  </ContextMenuRoot>
</template>
