import React, {useEffect, useRef} from 'react';
import SockJS from 'sockjs-client';
import Stomp from 'stompjs';
import type {Client as StompClient, Message as StompMessage} from 'stompjs';
import {toast, ToastContainer} from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

interface GlobalAlertListenerProps {
    deviceIds: string[];
}

const GlobalAlertListener: React.FC<GlobalAlertListenerProps> = ({deviceIds}) => {
    const stompClientRef = useRef<StompClient | null>(null);

    const deviceIdsFingerprint = deviceIds.sort().join(',');

    useEffect(() => {
        if (deviceIds.length === 0) return;


        const socket = new SockJS('http://localhost/websocket/ws');
        const stompClient = Stomp.over(socket);
        stompClient.debug = () => {
        };

        stompClient.connect(
            {},
            () => {
                console.log(`Global Alert Listener Connected. Monitoring ${deviceIds.length} devices.`);

                deviceIds.forEach((id) => {
                    stompClient.subscribe(`/topic/alerts/${id}`, (message: StompMessage) => {
                        console.log(message)
                        if (message.body) {
                            let payload
                            try {
                                payload = {
                                    message: message.body,
                                };

                                toast.error(
                                    <div>
                                        <strong>Energy Alert</strong>
                                        <p>{payload.message || "Overconsumption detected!"}</p>
                                    </div>,
                                    {
                                        position: "bottom-right",
                                        autoClose: 5000,
                                        hideProgressBar: false,
                                        closeOnClick: true,
                                        pauseOnHover: true,
                                        draggable: true,
                                        theme: "colored"
                                    }
                                );

                            } catch (e) {
                                console.error("Failed to parse alert", e);
                            }
                        }
                    });
                });
            },
            (error) => console.error("Global WS Error:", error)
        );

        stompClientRef.current = stompClient;

        return () => {
            if (stompClient && stompClient.connected) {
                stompClient.disconnect(() => console.log("Global Alert Listener Disconnected"));
            }
        };
    }, [deviceIdsFingerprint]);

    return <ToastContainer/>;
};

export default GlobalAlertListener;