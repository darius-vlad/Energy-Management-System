import * as React from 'react';
import {useNavigate, useParams} from 'react-router-dom';
import {getDeviceDetails, updateDevice} from '../../services/deviceService.ts';
import type {DeviceUpdateInterface} from '../../models/device-models/DeviceUpdateInterface.ts';
import styles from '../Admin-CreateUser/UserForm.module.css';

export default function AdminEditDevice() {
    const {deviceId} = useParams<{ deviceId: string }>();
    const navigate = useNavigate();
    const [formData, setFormData] = React.useState<DeviceUpdateInterface>({name: '', maximum_consumption: 0});
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState('');

    React.useEffect(() => {
        if (!deviceId) return;
        getDeviceDetails(deviceId)
            .then(data => {
                setFormData({name: data.name, maximum_consumption: data.maximum_consumption});
                setLoading(false);
            })
            .catch(err => {
                console.error("Failed to fetch device:", err);
                setError("Could not load device data.");
                setLoading(false);
            });
    }, [deviceId]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {name, value} = e.target;
        setFormData(prev => ({...prev, [name]: name === 'maximum_consumption' ? parseFloat(value) || 0 : value}));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!deviceId) return;
        setLoading(true);
        try {
            await updateDevice(deviceId, formData);
            alert('Device updated successfully!');
            navigate('/admin/devices');
        } catch (err) {
            console.error("Update failed:", err);
            alert('Failed to update device.');
        } finally {
            setLoading(false);
        }
    };

    if (loading && !error) return <div className={styles.formContainer}><h2>Loading...</h2></div>;
    if (error) return <div className={styles.formContainer}><h2 style={{color: 'red'}}>{error}</h2></div>;

    return (
        <div className={styles.formContainer}>
            <form onSubmit={handleSubmit} className={styles.userForm}>
                <h1>Edit Device</h1>

                {(Object.keys(formData) as Array<keyof DeviceUpdateInterface>).map((key) => (
                    <div className={styles.formGroup} key={key}>
                        <label htmlFor={key}>{key.charAt(0).toUpperCase() + key.slice(1).replace('_', ' ')}</label>
                        <input
                            type={key === 'maximum_consumption' ? 'number' : 'text'}
                            id={key}
                            name={key}
                            value={formData[key]}
                            onChange={handleChange}
                            required
                        />
                    </div>
                ))}
                <button type="submit" className={styles.submitButton} disabled={loading}>
                    {loading ? 'Updating...' : 'Update Device'}
                </button>
            </form>
        </div>
    );
}