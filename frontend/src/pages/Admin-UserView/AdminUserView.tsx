
import {useNavigate} from 'react-router-dom';
import {useAllUsers} from '../../hooks/useAllUsers';
import type {UserDetailsInterface} from '../../models/user-models/UserDetailsInterface.ts';

import styles from './AdminUserView.module.css';
import {deleteUser} from "../../services/userService.ts";

export default function AdminUserView() {
    const {users, isLoading, isError, mutateUsers} = useAllUsers();
    const navigate = useNavigate();

    const handleDelete = async (userId: string, userName: string) => {
        if (window.confirm(`Are you sure you want to delete "${userName}"?`)) {
            try {
                await deleteUser(userId);
                alert('User deleted successfully.');

                mutateUsers().catch(err => {
                    console.error("Failed to re-fetch users after deletion:", err);
                    alert("The user was deleted, but the user list could not be refreshed. The page may be out of date.");
                });

            } catch (error) {

                console.error("Delete failed:", error);
                alert('Failed to delete user. Please check the console for more details.');
            }
        }
    };


    if (isLoading) {
        return (
            <div className={styles.container}>
                <div className={styles.loadingState}>Loading users...</div>
            </div>
        );
    }


    if (isError) {
        return (
            <div className={styles.container}>
                <div className={styles.errorState}>
                    Error: Failed to load user data. You might not have permission to view this page.
                </div>
            </div>
        );
    }

    const usersFromTable: UserDetailsInterface[] = users || [];

    return (
        <div className={styles.container}>
            <div className={styles.pageHeader}>
                <h1>Admin - All Users</h1>
                <button
                    className={styles.createButton}
                    onClick={() => navigate('/admin/users/create')}
                >
                    + Create New User
                </button>
            </div>

            <div className={styles.tableContainer}>
                <table className={styles.userTable}>
                    <thead>
                    <tr>
                        <th>ID (UUID)</th>
                        <th>Name</th>
                        <th>Age</th>
                        <th className={styles.actionsHeader}>Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {usersFromTable.map((user) => (
                        <tr key={user.id}>
                            <td>{user.id}</td>
                            <td>{user.name}</td>
                            <td>{user.age}</td>

                            <td className={styles.actionsCell}>
                                <button
                                    className={`${styles.actionButton} ${styles.editButton}`}
                                    onClick={() => navigate(`/admin/users/edit/${user.id}`)}
                                >
                                    Edit
                                </button>
                                <button
                                    className={`${styles.actionButton} ${styles.deleteButton}`}
                                    onClick={() => handleDelete(user.id, user.name)}
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}