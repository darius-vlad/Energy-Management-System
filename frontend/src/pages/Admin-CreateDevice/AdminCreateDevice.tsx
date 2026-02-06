import * as React from 'react';
import {useNavigate} from 'react-router-dom';
import {createDevice} from '../../services/deviceService.ts';
import styles from '../Admin-CreateUser/UserForm.module.css';


type DeviceFormData = {
    name: string;
    maximum_consumption: number;
};

export default function AdminCreateDevice() {
    const navigate = useNavigate();
    const [formData, setFormData] = React.useState<DeviceFormData>({
        name: '',
        maximum_consumption: 0,
    });
    const [loading, setLoading] = React.useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {name, value} = e.target;
        setFormData(prev => ({...prev, [name]: name === 'maximum_consumption' ? parseFloat(value) || 0 : value}));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await createDevice(formData);
            alert('Device created successfully!');
            navigate('/admin/devices');
        } catch (error) {
            console.error("Device creation failed:", error);
            alert('Failed to create device.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.formContainer}>
            <form onSubmit={handleSubmit} className={styles.userForm}>
                <h1>Create New Device</h1>
                {(Object.keys(formData) as Array<keyof DeviceFormData>).map((key) => (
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
                    {loading ? 'Creating...' : 'Create Device'}
                </button>
            </form>
        </div>
    );
}