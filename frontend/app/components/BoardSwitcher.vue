<script setup lang="ts">
import { Plus as PlusIcon } from '@lucide/vue'

const { boards, boardId, selectBoard, createBoard } = useBoard()

function onCreate() {
  const name = window.prompt('Name of the new board')?.trim()
  if (name) createBoard(name)
}
</script>

<template>
  <div class="fixed left-6 top-6 z-10 flex items-center gap-1 rounded-xl border bg-white p-1 shadow-lg">
    <select
      class="h-8 rounded-lg bg-transparent px-2 text-sm hover:bg-muted"
      aria-label="Board"
      :value="boardId"
      @change="selectBoard(($event.target as HTMLSelectElement).value)"
    >
      <option v-for="board in boards" :key="board.id" :value="board.id">{{ board.name }}</option>
    </select>
    <div class="mx-1 h-6 w-px bg-border" />
    <button
      class="flex size-8 items-center justify-center rounded-lg hover:bg-muted"
      aria-label="New board"
      @click="onCreate"
    >
      <PlusIcon class="size-4" />
    </button>
  </div>
</template>
