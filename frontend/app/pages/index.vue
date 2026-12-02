<script setup lang="ts">
import type { Board } from '~/types/board'
import { Pencil as PencilIcon, Plus as PlusIcon, Trash2 as TrashIcon, UserPlus as UserPlusIcon } from '@lucide/vue'

// Overview of my boards: open, create, rename, delete and share them.
const { boards, load, addBoard, renameBoard, removeBoard, addMember } = useBoards()
const { user, load: loadUser } = useAuth()
await Promise.all([load(), loadUser()])

// After logging out, the boards of the previous user must disappear.
watch(user, load)

async function onAdd() {
  const name = window.prompt('Wie soll das Board heißen?', 'Neues Board')
  if (name) await navigateTo(`/boards/${await addBoard(name)}`)
}

function onRename(board: Board) {
  const name = window.prompt('Neuer Name', board.name)
  if (name && name !== board.name) renameBoard(board.id, name)
}

// Deleting a board also deletes every object on it, so ask first.
function onRemove(board: Board) {
  if (window.confirm(`„${board.name}“ und alles darauf löschen?`)) removeBoard(board.id)
}

// Only people who have logged in once have a profile and can be found.
async function onAddMember(board: Board) {
  const email = window.prompt(`Wen möchtest du zu „${board.name}“ einladen? (E-Mail)`)
  if (email && !(await addMember(board.id, email.trim()))) {
    window.alert('Niemand mit dieser E-Mail hat sich bisher angemeldet.')
  }
}
</script>

<template>
  <main class="mx-auto max-w-5xl p-8">
    <div class="mb-8 flex items-center justify-between">
      <div class="flex items-center gap-4">
        <h1 class="text-2xl font-semibold">
          Boards
        </h1>
        <UserMenu />
      </div>
      <Button v-if="user" @click="onAdd">
        <PlusIcon />
        Neues Board
      </Button>
    </div>

    <p v-if="!user" class="text-muted-foreground">
      Melde dich an, um deine Boards zu sehen.
    </p>
    <p v-else-if="!boards.length" class="text-muted-foreground">
      Noch keine Boards – leg das erste an.
    </p>

    <ul class="flex flex-col gap-3">
      <li
        v-for="board in boards"
        :key="board.id"
        class="group relative rounded-xl border bg-white shadow-sm transition-shadow hover:shadow-md"
      >
        <NuxtLink :to="`/boards/${board.id}`" class="flex items-center gap-4 py-4 pl-5 pr-32">
          <span class="truncate font-medium">{{ board.name }}</span>
          <span class="shrink-0 text-sm text-muted-foreground">{{ new Date(board.createdAt).toLocaleDateString('de-DE') }}</span>
          <span class="flex -space-x-2">
            <img
              v-for="member in board.members"
              :key="member.id"
              :src="member.avatarUrl"
              :alt="member.name"
              :title="member.name"
              referrerpolicy="no-referrer"
              class="size-6 rounded-full border-2 border-white bg-muted"
            >
          </span>
        </NuxtLink>
        <div class="absolute right-3 top-1/2 flex -translate-y-1/2 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          <Button variant="ghost" size="icon-sm" aria-label="Add member" @click="onAddMember(board)">
            <UserPlusIcon />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Rename board" @click="onRename(board)">
            <PencilIcon />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Delete board" @click="onRemove(board)">
            <TrashIcon />
          </Button>
        </div>
      </li>
    </ul>
  </main>
</template>
