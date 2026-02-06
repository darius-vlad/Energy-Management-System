import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAllDevices } from '../../hooks/useAllDevices';
import { deleteDevice, unassignDeviceToUser } from '../../services/deviceService.ts';

import styles from './AdminDeviceView.module.css';
import type {DeviceInterface} from "../../models/device-models/DeviceInterface.ts";
import AssignDeviceModal from "../../components/AssignDeviceModal/AssignDeviceModal.tsx";

export default function AdminDeviceView() {
    const { devices, isLoading, isError, mutate } = useAllDevices();
    const navigate = useNavigate();

    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const [selectedDevice, setSelectedDevice] = React.useState<DeviceInterface | null>(null);

    const openAssignModal = (device: DeviceInterface) => {
        setSelectedDevice(device);
        setIsModalOpen(true);
    };

    const handleAssignSuccess = () => {
        alert(`Device "${selectedDevice?.name}" assigned successfully!`);
        setIsModalOpen(false);
        setSelectedDevice(null);
        mutate();
    };


    const handleUnassign = async (device: DeviceInterface) => {

        if (!device.userId) return;

        const confirmMessage = device.assignedUser
            ? `Are you sure you want to unassign user "${device.assignedUser}" from device "${device.name}"?`
            : `Are you sure you want to unassign the user from device "${device.name}"?`;

        if (window.confirm(confirmMessage)) {
            try {

                await unassignDeviceToUser(device.userId, device.id);
                alert('Device unassigned successfully.');
                mutate();
            } catch (error) {
                console.error("Unassign failed:", error);
                alert('Failed to unassign device.');
            }
        }
    };

    const handleDelete = async (deviceId: string, deviceName: string) => {
        if (window.confirm(`Are you sure you want to delete the device "${deviceName}"?`)) {
            try {
                await deleteDevice(deviceId);
                alert('Device deleted successfully.');
                mutate();
            } catch (error) {
                console.error("Delete failed:", error);
                alert('Failed to delete device.');
            }
        }
    };

    if (isLoading) {
        return (
            <div className={styles.container}>
                <div className={styles.loadingState}>Loading devices...</div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className={styles.container}>
                <div className={styles.errorState}>
                    Error: Failed to load device data.
                </div>
            </div>
        );
    }
    return (
        <div className={styles.container}>
            <div className={styles.pageHeader}>
                <h1>Admin - All Devices</h1>
                <button
                    className={styles.createButton}
                    onClick={() => navigate('/admin/devices/create')}
                >
                    + Create New Device
                </button>
            </div>

            <div className={styles.tableContainer}>
                <table className={styles.userTable}>
                    <thead>
                    <tr>
                        <th>ID (UUID)</th>
                        <th>Name</th>
                        <th>Max Consumption</th>

                        <th>Assigned To</th>
                        <th className={styles.actionsHeader}>Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {(devices || []).map((device) => (
                        <tr key={device.id}>
                            <td style={{fontSize: '0.85rem', color: '#666'}}>{device.id}</td>
                            <td>{device.name}</td>
                            <td>{device.maximum_consumption} kWh</td>


                            <td>
                                {device.userId ? (
                                    <span className={styles.assignedUserBadge}>
                                        {device.assignedUser || 'Unknown User'}
                                    </span>
                                ) : (
                                    <span className={styles.noUser}>None</span>
                                )}
                            </td>

                            <td className={styles.actionsCell}>
                                <button
                                    className={`${styles.actionButton} ${styles.editButton}`}
                                    onClick={() => navigate(`/admin/devices/edit/${device.id}`)}
                                >
                                    Edit
                                </button>
                                <button
                                    className={`${styles.actionButton} ${styles.deleteButton}`}
                                    onClick={() => handleDelete(device.id, device.name)}
                                >
                                    Delete
                                </button>


                                {device.userId ? (
                                    <button
                                        className={`${styles.actionButton} ${styles.unassignButton}`}
                                        onClick={() => handleUnassign(device)}
                                        title="Unassign User"
                                    >
                                        Unassign
                                    </button>
                                ) : (
                                    <button
                                        className={`${styles.actionButton} ${styles.assignButton}`}
                                        onClick={() => openAssignModal(device)}
                                    >
                                        Assign
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {isModalOpen && selectedDevice && (
                <AssignDeviceModal
                    device={selectedDevice}
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={handleAssignSuccess}
                />
            )}
        </div>
    );
}