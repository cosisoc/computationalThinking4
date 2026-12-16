<script setup lang="ts">
// Who is on the board: this user first, then everyone else. A click on someone follows them.
defineProps<{ following: string | null }>()
const emit = defineEmits<{ follow: [userId: string] }>()
const { me, users } = usePresence()
</script>

<template>
  <div class="fixed right-6 top-6 flex items-center gap-1 rounded-xl border bg-white p-1.5 shadow-lg">
    <UserAvatar v-if="me" :member="me.user" />
    <button
      v-for="user in users.filter(user => user.id !== me?.user.id)"
      :key="user.id"
      :aria-label="`${user.name} folgen`"
      class="rounded-full outline-offset-1"
      :style="{ outline: following === user.id ? `2px solid ${peerColor(user.id)}` : 'none' }"
      @click="emit('follow', user.id)"
    >
      <UserAvatar :member="user" />
    </button>
  </div>
</template>
