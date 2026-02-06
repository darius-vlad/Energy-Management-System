import React, {useEffect, useState, useRef} from 'react';
import SockJS from 'sockjs-client';
import Stomp from 'stompjs';
import type {Client as StompClient, Message as StompMessage} from 'stompjs';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,

} from 'chart.js';
import {Line} from 'react-chartjs-2';
import styles from './EnergyGraphModal.module.css';
import {useDeviceHistory} from "../../hooks/useDeviceHistory.ts";
import type {HourlyEnergyInterface} from "../../models/monitoring-models/HourlyEnergyInterface.ts";
import type {
    ChartData,
    ChartOptions
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

interface EnergyGraphModalProps {
    deviceId: string;
    deviceName: string;
    onClose: () => void;
}

const EnergyGraphModal: React.FC<EnergyGraphModalProps> = ({deviceId, deviceName, onClose}) => {

    const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const stompClientRef = useRef<StompClient | null>(null);


    const {history, isLoading, mutateHistory} = useDeviceHistory(deviceId, selectedDate);

    const isToday = (dateString: string) => {
        const today = new Date().toISOString().split('T')[0];
        return dateString === today;
    };

    useEffect(() => {
        if (!isToday(selectedDate)) {
            if (stompClientRef.current) {
                try {
                    stompClientRef.current.disconnect(() => {
                        console.log("Switched to history: WS Disconnected");
                    });
                } catch (e) {
                    console.warn("Error disconnecting WS (it might be closed already):", e);
                }
                stompClientRef.current = null;
            }
            return;
        }

        console.log("Viewing Today: Initializing WebSocket...");
        const socket = new SockJS('http://localhost/websocket/ws');
        const stompClient: StompClient = Stomp.over(socket);
        stompClient.debug = () => {
        };

        stompClient.connect(
            {},
            () => {
                console.log("WS Connected for device:", deviceId);

                stompClient.subscribe(`/topic/energy-updates/${deviceId}`, (message: StompMessage) => {
                    if (message.body) {
                        try {
                            const newHourlyData: HourlyEnergyInterface = JSON.parse(message.body);
                            console.log("WS Update:", newHourlyData);


                            mutateHistory((currentData) => {
                                const safeData = currentData || [];


                                const filteredData = safeData.filter(d => {
                                    return d.timestamp !== newHourlyData.timestamp;
                                });


                                const updatedList = [...filteredData, newHourlyData];
                                return updatedList.sort((a, b) => a.timestamp - b.timestamp);
                            }, false);
                        } catch (e) {
                            console.error("Error parsing WS message", e);
                        }
                    }
                });
            },
            (error) => console.error("WS Connection Error:", error)
        );

        stompClientRef.current = stompClient;


        return () => {
            if (stompClient && stompClient.connected) {
                stompClient.disconnect(() => console.log("Cleanup: WS Disconnected"));
            }
        };
    }, [deviceId, selectedDate, mutateHistory]);


    const allHours = Array.from({length: 24}, (_, i) => i);

    const chartLabels = allHours.map(hour =>
        `${hour.toString().padStart(2, '0')}:00`
    );

    const chartValues = allHours.map(hour => {
        const dataPoint = history.find(d => {
            if (!d || !d.timestamp) return false;
            const recordDate = new Date(d.timestamp);
            return recordDate.getHours() === hour;
        });


        if (dataPoint) return dataPoint.totalConsumption;


        const viewingToday = isToday(selectedDate);

        if (!viewingToday) {

            return 0;
        } else {
            const currentHour = new Date().getHours();


            if (hour <= currentHour) {
                return 0;
            }
            return null;
        }
    });

    const data = {
        labels: chartLabels,
        datasets: [
            {
                label: 'Consumption (kWh)',
                data: chartValues,
                borderColor: '#66fcf1',
                backgroundColor: 'rgba(102, 252, 241, 0.2)',
                tension: 0.4,
                spanGaps: true
            },
        ],
    } as ChartData<'line'>;

    const options: ChartOptions<'line'> = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {labels: {color: '#333'}},
        },
        scales: {
            x: {
                ticks: {autoSkip: false, maxRotation: 90, minRotation: 0}
            },
            y: {
                beginAtZero: true,
                suggestedMax: 200
            },
        }
    };

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modalContainer} onClick={e => e.stopPropagation()}>


                <div className={styles.header}>
                    <div>
                        <h2>{deviceName}</h2>
                        {isToday(selectedDate) ? (
                            <span style={{color: 'green', fontSize: '0.8rem'}}>● Live Updates Active</span>
                        ) : (
                            <span style={{color: 'gray', fontSize: '0.8rem'}}>● Historical Data</span>
                        )}
                    </div>

                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className={styles.dateInput}
                    />
                </div>


                <div className={styles.chartArea} style={{height: '300px', marginTop: '20px'}}>
                    {isLoading ? (
                        <div style={{display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center'}}>
                            <p>Loading...</p>
                        </div>
                    ) : (

                        <Line options={options} data={data}/>
                    )}
                </div>

                <button onClick={onClose} style={{marginTop: '20px'}}>Close</button>
            </div>
        </div>
    );
};

export default EnergyGraphModal;