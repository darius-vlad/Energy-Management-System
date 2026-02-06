import "./Login.css";
import {Box, Button, CircularProgress, Typography} from "@mui/material";
import * as React from "react";
import StyledTextField from "../../components/CustomTextFields/StyledTextField.tsx";
import PasswordField from "../../components/CustomTextFields/PasswordField.tsx";
import {useNavigate} from "react-router-dom";
import {toast, ToastContainer} from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import {login} from "../../services/authService.ts";
import {jwtDecode} from "jwt-decode";
import {AxiosError} from "axios";

interface DecodedToken {
    sub: string;
    roles: string[];
    iat: number;
    exp: number;
}


export default function Login() {
    const navigate = useNavigate();
    const [username, setUsername] = React.useState<string>('');
    const [password, setPassword] = React.useState<string>('');
    const [loading, setLoading] = React.useState<boolean>(false);

    const notify = (message: string) => toast.error(message);


    const getRedirectPath = (roles: string[]): string => {
        if (roles.includes('ROLE_ADMIN')) {
            return '/admin/dashboard';
        }

        if (roles.includes('ROLE_USER')) {
            return '/user/dashboard';
        }
        return '/home';
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        try {
            setLoading(true);
            const credentials = {username, password};
            const response = await login(credentials);
            console.log('Login successful:', response.data);

            const token = response.data;
            localStorage.setItem('jwtToken', token);

            const decodedToken = jwtDecode<DecodedToken>(token);


            const userRoles = decodedToken.roles;
            console.log(`User roles detected: ${userRoles.join(', ')}`);


            const redirectPath = getRedirectPath(userRoles);

            navigate(redirectPath);

        } catch (e) {

            let errorMessage = "An unexpected error occurred.";


            if (e instanceof AxiosError) {
                if (e.response && e.response.data && e.response.data.error) {
                    errorMessage = e.response.data.error;
                } else if (e.response && e.response.data) {
                    errorMessage = e.response.data.message || JSON.stringify(e.response.data);
                } else {
                    errorMessage = e.message;
                }
            } else if (e instanceof Error) {
                errorMessage = e.message;
            }

            notify(errorMessage);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="login-window">
            <ToastContainer
                position="bottom-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="dark"
            />
            <div className="login-container">
                <form className="login-form" onSubmit={handleSubmit}>
                    <Box sx={{width: '100%', textAlign: 'center', mb: 2}}>
                        <Typography variant="h4" component="h1" gutterBottom sx={{color: 'white', fontWeight: 'bold'}}>
                            Login to Your Account
                        </Typography>
                        <Typography variant="subtitle1" sx={{color: 'grey.500'}}>
                            Don't have an account? <a href="/signup" style={{color: '#45a29e', textDecoration: 'none'}}>Sign
                            up.</a>
                        </Typography>
                    </Box>

                    <StyledTextField
                        label="Username"
                        type="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />

                    <PasswordField
                        label="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <Button
                        type="submit"
                        variant="contained"
                        fullWidth
                        disabled={loading}
                        sx={{
                            backgroundColor: "#45a29e",
                            '&:hover': {
                                backgroundColor: '#428784',
                            },
                            padding: '12px 0',
                            fontSize: "1rem",
                            fontWeight: "bold",
                            mt: 2,
                        }}
                    >
                        {loading ? <CircularProgress size={24} sx={{color: 'white'}}/> : 'Login'}
                    </Button>
                </form>
            </div>
        </div>
    );
}