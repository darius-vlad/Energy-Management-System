import DeviceList from "../../components/DeviceList/DeviceList.tsx";
import { useMyDevices } from "../../hooks/useMyDevices.ts";
import styles from './UserDashboard.module.css';
import {Bot} from "lucide-react";
import {useNavigate} from "react-router-dom";

function UserDashboard() {
    const { devices, isLoading, isError } = useMyDevices();

    const navigate = useNavigate();


    const handleChatClick = () => {
        navigate('/support');
    };

    if (isLoading) {
        return (

            <div className={styles.dashboardContainer}>
                <p className={styles.statusMessage}>Loading your devices...</p>
            </div>
        );
    }

    if (isError) {
        return (
            <div className={styles.dashboardContainer}>
                <div className={styles.statusMessage}>
                    <p className={styles.errorMessage}>
                        Could not load your devices. Please try refreshing the page.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.dashboardContainer}>
            <h1 className={styles.dashboardTitle}>My Devices</h1>

            {devices && devices.length > 0 ? (
                <div className={styles.deviceGrid}>
                    <DeviceList devices={devices}/>
                </div>
            ) : (
                <p className={styles.statusMessage}>
                    You have no devices assigned to your account.
                </p>
            )}

            <button
                className={styles.chatButton}
                onClick={handleChatClick}
                aria-label="Open Support Chat"
            >
                <Bot size={32} color="#1f2833" strokeWidth={2}/>
            </button>

        </div>
    );
}

export default UserDashboard;