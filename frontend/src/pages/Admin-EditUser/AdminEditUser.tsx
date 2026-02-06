import * as React from 'react';
import {useNavigate, useParams} from 'react-router-dom';
import {getUserDetails, updateUser} from '../../services/userService.ts';
import styles from '../Admin-CreateUser/UserForm.module.css';
import * as yup from 'yup';
import {userEditSchema} from "../../validation/userEditSchema.ts"; // Corrected path assumption

interface FormErrors {
    name?: string;
    age?: string;
    address?: string;
}

export default function AdminEditUser() {
    const {userId} = useParams<{ userId: string }>();
    const navigate = useNavigate();
    const [formData, setFormData] = React.useState({name: '', age: 0, address: ''});
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState('');
    const [errors, setErrors] = React.useState<FormErrors>({});

    React.useEffect(() => {

        if (!userId) return;
        getUserDetails(userId)
            .then(data => {
                setFormData({name: data.name, age: data.age, address: data.address});
                setLoading(false);
            })
            .catch(err => {
                console.error("Failed to fetch user:", err);
                setError("Could not load user data.");
                setLoading(false);
            });
    }, [userId]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {

        const {name, value} = e.target;
        setFormData(prev => ({...prev, [name]: name === 'age' ? parseInt(value) || 0 : value}));
        if (errors[name as keyof FormErrors]) {
            setErrors(prev => ({...prev, [name]: undefined}));
        }
    };


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userId) return;

        try {

            setErrors({});
            await userEditSchema.validate(formData, {abortEarly: false});


            setLoading(true);
            await updateUser(userId, formData);


            alert('User updated successfully!');
            navigate('/admin/users');

            setLoading(false);

        } catch (err) {

            if (err instanceof yup.ValidationError) {

                const newErrors = err.inner.reduce((acc, currentError) => {
                    if (currentError.path) {
                        acc[currentError.path as keyof FormErrors] = currentError.message;
                    }
                    return acc;
                }, {} as FormErrors);
                setErrors(newErrors);
            } else {

                console.error("Update failed:", err);
                alert('Failed to update user.');

                setLoading(false);
            }
        }
    };


    if (loading && !error) return <div className={styles.formContainer}><h2>Loading...</h2></div>;
    if (error) return <div className={styles.formContainer}><h2 className={styles.errorMessage}>{error}</h2></div>;

    return (
        <div className={styles.formContainer}>
            <form onSubmit={handleSubmit} className={styles.userForm} noValidate>
                <h1>Edit User</h1>
                <div className={styles.formGroup}>
                    <label htmlFor="name">Name</label>
                    <input
                        type="text" id="name" name="name"
                        value={formData.name} onChange={handleChange}
                        className={errors.name ? styles.inputError : ''}
                    />
                    {errors.name && <span className={styles.errorText}>{errors.name}</span>}
                </div>
                <div className={styles.formGroup}>
                    <label htmlFor="age">Age</label>
                    <input
                        type="number" id="age" name="age"
                        value={formData.age} onChange={handleChange}
                        className={errors.age ? styles.inputError : ''}
                    />
                    {errors.age && <span className={styles.errorText}>{errors.age}</span>}
                </div>
                <div className={styles.formGroup}>
                    <label htmlFor="address">Address</label>
                    <input
                        type="text" id="address" name="address"
                        value={formData.address} onChange={handleChange}
                        className={errors.address ? styles.inputError : ''}
                    />
                    {errors.address && <span className={styles.errorText}>{errors.address}</span>}
                </div>
                <button type="submit" className={styles.submitButton} disabled={loading}>
                    {loading ? 'Updating...' : 'Update User'}
                </button>
            </form>
        </div>
    );
}