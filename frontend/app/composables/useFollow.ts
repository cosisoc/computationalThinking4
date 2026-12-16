import type { Point, Viewport } from '~/types/presence'

// Following someone: this screen shows what they see, at their zoom, centered on the same spot.
// Screens can have different sizes, so it is the middle of the screen that matches, not the corner.
export function useFollow(offset: Ref<Point>, scale: Ref<number>) {
  const { peers } = usePresence()
  const following = ref<string | null>(null)
  const leader = computed(() => peers.value.find(peer => peer.user.id === following.value))

  // Whenever the leader scrolls or zooms. If they leave the board, following ends.
  watch(leader, (peer) => {
    if (!peer) following.value = null
    else if (peer.viewport) jumpTo(peer.viewport)
  })

  function jumpTo(viewport: Viewport) {
    scale.value = viewport.scale
    offset.value = {
      x: window.innerWidth / 2 - viewport.x * viewport.scale,
      y: window.innerHeight / 2 - viewport.y * viewport.scale,
    }
  }

  // A second click on the same person stops following.
  function toggle(userId: string) {
    following.value = following.value === userId ? null : userId
  }

  function stop() {
    following.value = null
  }

  return { following: readonly(following), toggle, stop }
}
