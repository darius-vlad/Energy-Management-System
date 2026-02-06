import React, {useState, useEffect, useRef} from 'react';
import SockJS from 'sockjs-client';
import Stomp, {Client as StompClient} from 'stompjs';
import {Send, Bot, Headset} from 'lucide-react';
import {sendChatMessage} from '../../services/chatService';
import styles from './ChatPage.module.css';


const ADMIN_UUID = "00000000-0000-0000-0000-000000000000";

interface Message {
    content: string;
    senderId: string;
    timestamp: string;
}

const getUserIdFromToken = (): string => {
    const token = localStorage.getItem("jwtToken");
    if (!token) return "";

    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function (c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));

        const decoded = JSON.parse(jsonPayload);
        return decoded.personId || " "
    } catch (e) {
        console.error("Failed to decode token", e);
        return "";
    }
};

const ChatPage = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [connectToAdmin, setConnectToAdmin] = useState(false);
    const [userId, setUserId] = useState<string>("");


    const [isTyping, setIsTyping] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const stompClientRef = useRef<StompClient | null>(null);

    useEffect(() => {
        const id = getUserIdFromToken();
        if (id) {
            setUserId(id);
        }
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({behavior: "smooth"});
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    useEffect(() => {
        if (!userId) return;

        const socket = new SockJS('http://localhost/websocket/ws');
        const stompClient = Stomp.over(socket);
        stompClient.debug = () => {
        };

        stompClient.connect({}, () => {
            stompClient.subscribe(`/topic/chat/${userId}`, (msg) => {
                if (msg.body) {
                    const newMsg = JSON.parse(msg.body);

                    setMessages(prev => [...prev, newMsg]);

                    setIsTyping(false);
                }
            });
        });

        stompClientRef.current = stompClient;

        return () => {
            if (stompClient && stompClient.connected) {
                stompClient.disconnect(() => console.log("Cleanup: WS Disconnected"));
            }
        };
    }, [userId]);

    const handleSend = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!input.trim() || !userId) return;

        const targetRecipient = connectToAdmin ? ADMIN_UUID : userId;

        const payload = {
            senderId: userId,
            recipientId: targetRecipient,
            content: input
        };

        const optimisticMsg: Message = {
            content: input,
            senderId: userId,
            timestamp: new Date().toISOString()
        };

        setMessages(prev => [...prev, optimisticMsg]);
        setInput("");


        setIsTyping(true);

        try {
            await sendChatMessage(payload);
        } catch (error) {
            console.error("Failed to send:", error);
            setIsTyping(false);
        }
    };

    const formatTime = (isoString: string) => {
        if (!isoString) return "";
        const date = new Date(isoString);
        return date.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
    };

    return (
        <div className={styles.chatContainer}>
            <div className={styles.header}>
                <div className={styles.titleGroup}>
                    <h2>
                        {connectToAdmin ? "Live Support" : "AI Assistant"}
                    </h2>
                    <div className={styles.statusIndicator}>
                        <span className={styles.onlineDot}></span>
                        {connectToAdmin ? "Connected to Agent" : "Bot Online"}
                    </div>
                </div>

                <button
                    className={`${styles.adminButton} ${connectToAdmin ? styles.active : ''}`}
                    onClick={() => setConnectToAdmin(!connectToAdmin)}
                >
                    {connectToAdmin ? <Bot size={18}/> : <Headset size={18}/>}
                    {connectToAdmin ? "Switch to Bot" : "Speak to Agent"}
                </button>
            </div>

            <div className={styles.messagesArea}>
                <div className={`${styles.messageRow} ${styles.received}`}>
                    <div className={styles.bubble}>
                        Hello! I am your Energy Assistant. Ask me about your usage, prices, or alerts.
                        <span className={styles.timestamp}>{new Date().toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                        })}</span>
                    </div>
                </div>

                {messages.map((msg, index) => {
                    const isMyMessage = msg.senderId === userId;
                    return (
                        <div
                            key={index}
                            className={`${styles.messageRow} ${isMyMessage ? styles.sent : styles.received}`}
                        >
                            <div className={styles.bubble}>
                                {msg.content}
                                <span className={styles.timestamp}>{formatTime(msg.timestamp)}</span>
                            </div>
                        </div>
                    );
                })}


                {isTyping && (
                    <div className={styles.typingContainer}>
                        <div className={styles.typingBubble}>
                            <div className={styles.dot}></div>
                            <div className={styles.dot}></div>
                            <div className={styles.dot}></div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef}/>
            </div>

            <form className={styles.inputArea} onSubmit={handleSend}>
                <input
                    type="text"
                    className={styles.inputField}
                    placeholder={connectToAdmin ? "Type a message to support..." : "Ask the AI assistant..."}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                />
                <button type="submit" className={styles.sendButton} disabled={!input.trim()}>
                    <Send size={20}/>
                </button>
            </form>
        </div>
    );
};

export default ChatPage;