import { useState } from 'react';
import type { DeviceInterface } from "../../models/device-models/DeviceInterface.ts";
import styles from './DeviceCard.module.css';
import EnergyGraphModal from "../EnergyGraphModal/EnergyGraphModal.tsx";

interface DeviceCardProps {
    device: DeviceInterface | undefined;
}

function DeviceCard({ device }: DeviceCardProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);

    if (!device) {
        return (
            <div className={styles.cardWrapper}>
                <div style={{ color: '#45a29e' }}>Loading...</div>
            </div>
        );
    }

    return (
        <>
            <div className={styles.cardWrapper}>
                <h2 className={styles.deviceName} title={device.name}>
                    {device.name}
                </h2>

                <div className={styles.consumptionWrapper}>
                    <p className={styles.consumptionLabel}>
                        Max Consumption
                    </p>
                    <p className={styles.consumptionValue}>
                        {device.maximum_consumption} kWh
                    </p>
                </div>

                <button
                    className={styles.showGraphButton}
                    onClick={() => setIsModalOpen(true)}
                >
                    Show Graphic
                </button>
            </div>

            {isModalOpen && (
                <EnergyGraphModal
                    deviceId={device.id}
                    deviceName={device.name}
                    onClose={() => setIsModalOpen(false)}
                />
            )}
        </>
    );
}

export default DeviceCard;