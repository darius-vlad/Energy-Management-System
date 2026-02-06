import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { signup } from '../../services/authService.ts';
import styles from './UserForm.module.css';

import * as yup from 'yup';
import {userCreateSchema} from "../../validation/userCreateSchema.ts";



interface FormErrors {
    username?: string;
    password?: string;
    name?: string;
    address?: string;
    age?: string;
}

export default function AdminCreateUser() {
    const navigate = useNavigate();
    const [formData, setFormData] = React.useState({
        username: '',
        password: '',
        name: '',
        address: '',
        age: 0,
    });
    const [loading, setLoading] = React.useState(false);

    const [errors, setErrors] = React.useState<FormErrors>({});

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name === 'age' ? parseInt(value) || 0 : value }));


        if (errors[name as keyof FormErrors]) {
            setErrors(prev => ({ ...prev, [name]: undefined }));
        }
    };


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {

            setErrors({});
            await userCreateSchema.validate(formData, { abortEarly: false });


            setLoading(true);
            await signup(formData);
            alert('User created successfully!');
            navigate('/admin/users'); //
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

                console.error("Creation failed:", err);
                alert('Failed to create user.');

                setLoading(false);
            }
        }
    };

    return (
        <div className={styles.formContainer}>

            <form onSubmit={handleSubmit} className={styles.userForm} noValidate>
                <h1>Create New User</h1>


                <div className={styles.formGroup}>
                    <label htmlFor="username">Username</label>
                    <input
                        type="text" id="username" name="username"
                        value={formData.username} onChange={handleChange}
                        className={errors.username ? styles.inputError : ''}
                    />
                    {errors.username && <span className={styles.errorText}>{errors.username}</span>}
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="password">Password</label>
                    <input
                        type="password" id="password" name="password"
                        value={formData.password} onChange={handleChange}
                        className={errors.password ? styles.inputError : ''}
                    />
                    {errors.password && <span className={styles.errorText}>{errors.password}</span>}
                </div>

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
                    <label htmlFor="address">Address</label>
                    <input
                        type="text" id="address" name="address"
                        value={formData.address} onChange={handleChange}
                        className={errors.address ? styles.inputError : ''}
                    />
                    {errors.address && <span className={styles.errorText}>{errors.address}</span>}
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

                <button type="submit" className={styles.submitButton} disabled={loading}>
                    {loading ? 'Creating...' : 'Create User'}
                </button>
            </form>
        </div>
    );
}