import { createRoot } from "react-dom/client"
import { useEffect, useRef, useState } from "react"
import type { FormEvent } from "react"
import { io } from "socket.io-client"
import type { Socket } from "socket.io-client"
import "../../css/app.css"
import { Page } from "../components/Page"
import { ErrorAlert, Loading } from "../components/Status"
import { listMyCoursesApi } from "../api/enrollmentApi"
import { getErrorMessage } from "../utils/getErrorMessage"
import { clearAuthCookie, goToLogin } from "../utils/authCookie"
import type { Course, User } from "../types/models"
import type { ChatMessage, ClientToServerEvents, ServerToClientEvents } from "../types/chat"

type ChatSocket = Socket<ServerToClientEvents, ClientToServerEvents>

const TYPING_THROTTLE_MS = 1500
const TYPING_HIDE_MS = 3000

// V9 - Chat da sala: a sala é um curso com o qual o usuário tem N×N
const Chat = ({ user }: { user: User }) => {
    const [rooms, setRooms] = useState<Course[]>([])
    const [roomId, setRoomId] = useState<number | null>(null)
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [online, setOnline] = useState<string[]>([])
    const [typingName, setTypingName] = useState("")
    const [text, setText] = useState("")
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [isConnected, setIsConnected] = useState(false)

    const socketRef = useRef<ChatSocket | null>(null)
    const bottomRef = useRef<HTMLDivElement>(null)
    const lastTypingRef = useRef(0)
    const roomIdRef = useRef<number | null>(null)

    // Salas = cursos em que estou matriculado
    useEffect(() => {
        const load = async () => {
            try {
                setRooms(await listMyCoursesApi())
            } catch (err) {
                setError(getErrorMessage(err, "Erro ao carregar as salas"))
            }

            setIsLoading(false)
        }

        load()
    }, [])

    // Uma conexão por tela: o MESMO cookie auth_token abre o Socket.IO (withCredentials). Limpeza: desconecta
    useEffect(() => {
        const socket: ChatSocket = io({ withCredentials: true, transports: ["websocket"] })
        socketRef.current = socket

        const handleConnect = () => {
            setIsConnected(true)
            const currentRoom = roomIdRef.current
            if (currentRoom !== null) socket.emit("chat:join", { roomId: currentRoom })
        }

        const handleDisconnect = () => setIsConnected(false)

        const handleConnectError = (connectError: Error) => {
            const isAuthError = ["Token ausente", "Token inválido", "Token expirado"].includes(connectError.message)

            if (isAuthError) {
                clearAuthCookie()
                goToLogin()
                return
            }

            setError(`Sem conexão com o chat: ${connectError.message}`)
        }

        const handleMessage = (message: ChatMessage) => {
            if (message.roomId !== roomIdRef.current) return
            setMessages((current) => [...current, message])
            setTypingName("")
        }

        socket.on("connect", handleConnect)
        socket.on("disconnect", handleDisconnect)
        socket.on("connect_error", handleConnectError)
        socket.on("chat:message", handleMessage)
        socket.on("chat:online", ({ roomId: id, users }) => {
            if (id === roomIdRef.current) setOnline(users)
        })
        socket.on("chat:typing", ({ roomId: id, userId, name }) => {
            if (id === roomIdRef.current && userId !== user.id) setTypingName(name)
        })
        socket.on("chat:error", ({ error: message }) => setError(message))

        return () => {
            socket.disconnect()
            socketRef.current = null
        }
    }, [user.id])

    // "fulano está digitando…" some sozinho depois de alguns segundos
    useEffect(() => {
        if (typingName === "") return
        const timer = setTimeout(() => setTypingName(""), TYPING_HIDE_MS)
        return () => clearTimeout(timer)
    }, [typingName])

    // Rolagem: a última mensagem sempre visível
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages])

    const handleRoomChange = (id: number) => {
        roomIdRef.current = id
        setRoomId(id)
        setMessages([])
        setOnline([])
        setError("")
        socketRef.current?.emit("chat:join", { roomId: id })
    }

    const handleTextChange = (value: string) => {
        setText(value)
        const now = Date.now()

        if (roomId === null || now - lastTypingRef.current < TYPING_THROTTLE_MS) return

        lastTypingRef.current = now
        socketRef.current?.emit("chat:typing", { roomId })
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const trimmed = text.trim()

        if (roomId === null || trimmed === "") return

        socketRef.current?.emit("chat:message", { roomId, text: trimmed })
        setText("")
    }

    if (isLoading) {
        return <Loading />
    }

    return (
        <div className="row g-3">
            <div className="col-md-3">
                <h2 className="h6">Salas (meus cursos)</h2>
                {rooms.length === 0 && <p className="text-secondary small">Matricule-se em um curso para entrar numa sala.</p>}
                <div className="list-group mb-3">
                    {rooms.map(({ id, name }) => (
                        <button key={id} type="button" className={`list-group-item list-group-item-action ${id === roomId ? "active" : ""}`} onClick={() => handleRoomChange(id)}>
                            {name}
                        </button>
                    ))}
                </div>

                <h2 className="h6">Online {roomId !== null && `(${online.length})`}</h2>
                <ul className="small">
                    {online.map((name, index) => <li key={`${name}-${index}`}>{name}</li>)}
                </ul>
                <p className="small text-secondary">{isConnected ? "Conectado" : "Desconectado"}</p>
            </div>

            <div className="col-md-9">
                <ErrorAlert message={error} />
                {roomId === null && <p className="text-secondary">Escolha uma sala.</p>}

                {roomId !== null && (
                    <>
                        <div className="border rounded p-3 mb-2 bg-light" style={{ height: 360, overflowY: "auto" }}>
                            {messages.length === 0 && <p className="text-secondary small">Nenhuma mensagem ainda.</p>}
                            {messages.map(({ userId, name, text: body, sentAt }) => (
                                <div key={`${sentAt}-${userId}`} className={`mb-2 ${userId === user.id ? "text-end" : ""}`}>
                                    <small className="text-secondary">{name} · {new Date(sentAt).toLocaleTimeString("pt-BR")}</small>
                                    <div>{body}</div>
                                </div>
                            ))}
                            <div ref={bottomRef} />
                        </div>

                        <p className="small text-secondary" style={{ minHeight: 20 }}>{typingName && `${typingName} está digitando…`}</p>

                        <form className="d-flex gap-2" onSubmit={handleSubmit}>
                            <input className="form-control" placeholder="Mensagem" maxLength={1000} value={text} onChange={(event) => handleTextChange(event.target.value)} />
                            <button type="submit" className="btn btn-primary" disabled={!isConnected}>Enviar</button>
                        </form>
                    </>
                )}
            </div>
        </div>
    )
}

createRoot(document.getElementById("root")!).render(
    <Page active="chat" title="Chat da sala">{(user) => <Chat user={user} />}</Page>
)
