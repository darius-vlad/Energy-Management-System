import axios from "axios";


const API_URL = "http://localhost/chat";
const apiClient = axios.create({baseURL: API_URL});


export interface ChatMessageRequest {
    senderId: string;
    recipientId: string;
    content: string;
}

const getToken = () => {
    const token = localStorage.getItem('jwtToken');
    if (!token) throw new Error('Not authorized: No token found.');
    return token;
};


export const sendChatMessage = async (messageRequest: ChatMessageRequest) => {
    const token = getToken();
    return apiClient.post('/send', messageRequest, {
        headers: {'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json'},
    });
};
