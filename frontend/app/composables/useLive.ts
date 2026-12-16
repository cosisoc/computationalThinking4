import type { ClientMessage, ServerMessage } from '~/types/presence'

// One live connection at a time: the board that is open right now.
let socket: WebSocket | null = null

// The only place that knows about the WebSocket. Everyone else just sends and receives messages.
// The browser sends the login cookies along with the handshake, so the backend knows who connects.
export function useLive() {
  // Resolves once the connection is open (or failed), so nothing sent right after gets lost.
  function connect(boardId: string, onMessage: (message: ServerMessage) => void) {
    disconnect()
    const url = `${useRuntimeConfig().public.apiBase.replace(/^http/, 'ws')}/boards/${boardId}/live`
    const opened = new WebSocket(url)
    opened.onmessage = event => onMessage(JSON.parse(event.data))
    socket = opened
    return new Promise<void>((resolve) => {
      opened.onopen = () => resolve()
      opened.onerror = () => resolve()
    })
  }

  // No reconnect yet: if the connection drops, messages are lost until the page is reloaded.
  function send(message: ClientMessage) {
    if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message))
  }

  function disconnect() {
    socket?.close()
    socket = null
  }

  return { connect, send, disconnect }
}
