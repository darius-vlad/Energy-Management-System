import * as React from 'react';
import {useAllUsers} from '../../hooks/useAllUsers';
import {assignDeviceToUser} from '../../services/deviceService';
import type {DeviceInterface} from '../../models/device-models/DeviceInterface';

import styles from './AssignDeviceModal.module.css';

interface AssignDeviceModalProps {
    device: DeviceInterface;
    onClose: () => void;
    onSuccess: () => void;
}

export default function AssignDeviceModal({device, onClose, onSuccess}: AssignDeviceModalProps) {
    const {users, isLoading: usersLoading, isError: usersError} = useAllUsers();

    const [selectedUserId, setSelectedUserId] = React.useState<string>('');
    const [isAssigning, setIsAssigning] = React.useState(false);

    const handleAssign = async () => {
        if (!selectedUserId) {
            alert('Please select a user.');
            return;
        }
        setIsAssigning(true);
        try {
            await assignDeviceToUser(selectedUserId, device.id);
            onSuccess();
        } catch (error) {
            console.error('Failed to assign device:', error);
            alert('Failed to assign device. Please try again.');
        } finally {
            setIsAssigning(false);
        }
    };

    return (

        <div className={styles.modalOverlay}>
            <div className={styles.modalContent}>
                <h2>Assign Device: "{device.name}"</h2>

                {usersLoading && <p>Loading users...</p>}
                {usersError && <p className={styles.errorText}>Could not load users.</p>}

                {users && (
                    <div className={styles.formGroup}>
                        <label htmlFor="user-select">Select a User:</label>
                        <select
                            id="user-select"
                            value={selectedUserId}
                            onChange={(e) => setSelectedUserId(e.target.value)}
                            className={styles.userSelect}
                        >
                            <option value="" disabled>-- Please choose a user --</option>
                            {users.map(user => (
                                <option key={user.id} value={user.id}>
                                    {user.name} ({user.id})
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                <div className={styles.modalActions}>
                    <button onClick={onClose} className={styles.cancelButton} disabled={isAssigning}>
                        Cancel
                    </button>
                    <button onClick={handleAssign} className={styles.assignButton}
                            disabled={isAssigning || !selectedUserId}>
                        {isAssigning ? 'Assigning...' : 'Assign'}
                    </button>
                </div>
            </div>
        </div>
    );
}