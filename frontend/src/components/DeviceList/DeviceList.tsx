import type {DeviceInterface} from "../../models/device-models/DeviceInterface.ts";
import DeviceCard from "../DeviceCard/DeviceCard.tsx";
import styles from './DeviceList.module.css';

interface DeviceListProps {
    devices: DeviceInterface[] | undefined;
}

function DeviceList({devices}: DeviceListProps) {
    if (!devices || devices.length === 0) {
        return (
            <div className={styles.placeholderContainer}>
                <p>{!devices ? "Loading Devices..." : "No Devices Found."}</p>
            </div>
        );
    }

    return (
        <>
            {devices.map((device) => (
                <DeviceCard key={device.id} device={device}/>
            ))}
        </>
    );
}

export default DeviceList;