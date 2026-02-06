import {useNavigate} from 'react-router-dom';
import {Button, Typography, Box} from '@mui/material';
import styles from './AdminDashboard.module.css';

function AdminDashboard() {
    const navigate = useNavigate();

    return (
        <div className={styles.adminDashboardContainer}>
            <Typography
                variant="h3"
                component="h1"
                className={styles.dashboardTitle}
            >
                Admin Dashboard
            </Typography>

            <Box className={styles.buttonContainer}>
                <Button
                    variant="contained"
                    onClick={() => navigate('/admin/users')}
                    className={styles.dashboardButton}
                >
                    See Users
                </Button>
                <Button
                    variant="contained"
                    onClick={() => navigate('/admin/devices')}
                    className={styles.dashboardButton}
                >
                    See Devices
                </Button>
                <Button
                    variant="contained"
                    onClick={() => navigate('/admin/chat')}
                    className={styles.dashboardButton}
                    color="secondary"
                >
                    Support Inbox
                </Button>
            </Box>
        </div>
    );
}

export default AdminDashboard;