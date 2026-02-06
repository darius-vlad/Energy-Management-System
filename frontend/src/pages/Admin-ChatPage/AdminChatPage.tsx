import React, {useState, useEffect, useRef} from 'react';
import SockJS from 'sockjs-client';
import Stomp, {Client as StompClient} from 'stompjs';
import {Send, User, MessageSquare} from 'lucide-react';
import {sendChatMessage} from '../../services/chatService';
import type {ChatMessageRequest} from '../../services/chatService';
import styles from './AdminChatPage.module.css';

const MY_ADMIN_ID = "00000000-0000-0000-0000-000000000000";

interface Message {
    content: string;
    senderId: string;
    recipientId: string;
    timestamp: string;
}


interface ChatSession {
    userId: string;
    userName: string;
    messages: Message[];
    unreadCount: number;
}

const AdminChatPage = () => {
    const [sessions, setSessions] = useState<Record<string, ChatSession>>({});
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const [input, setInput] = useState("");

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const stompClientRef = useRef<StompClient | null>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({behavior: "smooth"});
    };

    useEffect(() => {
        scrollToBottom();
    }, [sessions, selectedUserId]);

    useEffect(() => {
        const socket = new SockJS('http://localhost/websocket/ws');
        const stompClient = Stomp.over(socket);
        stompClient.debug = () => {
        };

        stompClient.connect({}, () => {
            console.log("Admin Chat Connected");

            stompClient.subscribe(`/topic/chat/${MY_ADMIN_ID}`, (msg) => {
                if (msg.body) {
                    const newMsg: Message = JSON.parse(msg.body);
                    if (newMsg.senderId === MY_ADMIN_ID) {
                        return;
                    }
                    handleIncomingMessage(newMsg);
                }
            });
        });

        stompClientRef.current = stompClient;

        return () => {
            if (stompClient && stompClient.connected) {
                stompClient.disconnect(() => console.log("Admin WS Disconnected"));
            }
        };
    }, []);

    const handleIncomingMessage = (msg: Message) => {
        const normalize = (id: string) => id ? id.toLowerCase().trim() : "";

        const safeRecipientId = normalize(msg.recipientId);
        const safeAdminId = normalize(MY_ADMIN_ID);

        let chatPartnerId;


        if (safeRecipientId === safeAdminId) {

            chatPartnerId = normalize(msg.senderId);
        } else {

            chatPartnerId = safeRecipientId;
        }


        if (chatPartnerId === safeAdminId) {
            return;
        }

        setSessions(prev => {
            const existingSession = prev[chatPartnerId] || {
                userId: chatPartnerId,
                userName: `User ${chatPartnerId.substring(0, 6)}...`,
                messages: [],
                unreadCount: 0
            };


            const isOutgoing = safeRecipientId !== safeAdminId;

            const updatedSession = {
                ...existingSession,
                messages: [...existingSession.messages, msg],

                unreadCount: (selectedUserId !== chatPartnerId && !isOutgoing)
                    ? existingSession.unreadCount + 1
                    : existingSession.unreadCount
            };

            return {
                ...prev,
                [chatPartnerId]: updatedSession
            };
        });
    };
    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || !selectedUserId) return;

        const payload: ChatMessageRequest = {
            senderId: MY_ADMIN_ID,
            recipientId: selectedUserId,
            content: input
        };


        const optimisticMsg: Message = {
            content: input,
            senderId: MY_ADMIN_ID,
            recipientId: selectedUserId,
            timestamp: new Date().toISOString()
        };
        handleIncomingMessage(optimisticMsg);

        setInput("");

        try {
            await sendChatMessage(payload);
        } catch (error) {
            console.error("Failed to send admin reply", error);
        }
    };


    const selectUser = (userId: string) => {
        setSelectedUserId(userId);

        setSessions(prev => ({
            ...prev,
            [userId]: {...prev[userId], unreadCount: 0}
        }));
    };

    const formatTime = (isoString: string) => {
        if (!isoString) return "";
        const date = new Date(isoString);
        return date.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
    };

    return (
        <div className={styles.adminChatContainer}>

            <div className={styles.sidebar}>
                <div className={styles.sidebarHeader}>
                    <h3>Inbox</h3>
                    <span className={styles.badge}>{Object.keys(sessions).length}</span>
                </div>
                <div className={styles.userList}>
                    {Object.values(sessions).length === 0 && (
                        <p className={styles.emptyState}>No active chats yet.</p>
                    )}
                    {Object.values(sessions).filter(session => session.userId.toLowerCase() !== MY_ADMIN_ID.toLowerCase()).map(session => (
                        <div
                            key={session.userId}
                            className={`${styles.userItem} ${selectedUserId === session.userId ? styles.activeUser : ''}`}
                            onClick={() => selectUser(session.userId)}
                        >
                            <div className={styles.avatar}>
                                <User size={20}/>
                            </div>
                            <div className={styles.userInfo}>
                                <span className={styles.userName}>{session.userName}</span>
                                <span className={styles.lastMsg}>
                                    {session.messages[session.messages.length - 1]?.content.substring(0, 25)}...
                                </span>
                            </div>
                            {session.unreadCount > 0 && (
                                <span className={styles.unreadBadge}>{session.unreadCount}</span>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            <div className={styles.chatArea}>
                {selectedUserId ? (
                    <>
                        <div className={styles.chatHeader}>
                            <h2>Chatting with {sessions[selectedUserId]?.userName}</h2>
                            <small>User ID: {selectedUserId}</small>
                        </div>

                        <div className={styles.messagesList}>
                            {sessions[selectedUserId]?.messages.map((msg, idx) => {
                                const isMe = msg.senderId === MY_ADMIN_ID;
                                return (
                                    <div key={idx}
                                         className={`${styles.messageRow} ${isMe ? styles.sent : styles.received}`}>
                                        <div className={styles.bubble}>
                                            {msg.content}
                                            <span className={styles.time}>{formatTime(msg.timestamp)}</span>
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={messagesEndRef}/>
                        </div>

                        <form className={styles.inputArea} onSubmit={handleSend}>
                            <input
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                placeholder="Type a reply..."
                                className={styles.input}
                            />
                            <button type="submit" className={styles.sendBtn}>
                                <Send size={18}/>
                            </button>
                        </form>
                    </>
                ) : (
                    <div className={styles.noSelection}>
                        <MessageSquare size={64} color="#45a29e"/>
                        <h3>Select a conversation to start chatting</h3>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminChatPage;