// Os 3 Events que o navegador envia e o que o servidor devolve, tipados para o Socket do Socket.IO

export type ChatMessage = {
    roomId: number
    userId: number
    name: string
    text: string
    sentAt: number
}

export type OnlineList = {
    roomId: number
    users: string[]
}

export type TypingNotice = {
    roomId: number
    userId: number
    name: string
}

export type ChatError = {
    roomId: number
    error: string
}

export interface ClientToServerEvents {
    "chat:join": (payload: { roomId: number }) => void
    "chat:message": (payload: { roomId: number; text: string }) => void
    "chat:typing": (payload: { roomId: number }) => void
}

export interface ServerToClientEvents {
    "chat:message": (payload: ChatMessage) => void
    "chat:online": (payload: OnlineList) => void
    "chat:typing": (payload: TypingNotice) => void
    "chat:error": (payload: ChatError) => void
}
