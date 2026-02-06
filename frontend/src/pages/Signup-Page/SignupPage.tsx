import "./Signup.css";
import {Box, Button, CircularProgress, Typography} from "@mui/material";
import {yupResolver} from '@hookform/resolvers/yup';
import {useForm} from 'react-hook-form';
import {useNavigate} from "react-router-dom";
import {toast, ToastContainer} from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import {AxiosError} from "axios";

import StyledTextField from "../../components/CustomTextFields/StyledTextField.tsx";
import PasswordField from "../../components/CustomTextFields/PasswordField.tsx";
import {signup} from "../../services/authService.ts";
import type {UserCreationInterface} from "../../models/user-models/UserCreationInterface.ts";
import {signupSchema} from "../../validation/authSchema.ts";

export default function Signup() {
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        formState: {errors, isSubmitting}
    } = useForm<UserCreationInterface>({
        resolver: yupResolver(signupSchema),
        defaultValues: {
            username: '',
            name: '',
            age: 0,
            address: '',
            password: ''
        }
    });


    const notifyError = (message: string) => toast.error(message);
    const notifySuccess = (message: string) => toast.success(message);

    const onSubmit = async (data: UserCreationInterface) => {
        try {
            const response = await signup(data);
            console.log('Signup successful:', response.data);


            notifySuccess("Account created successfully! Redirecting to login...");


            setTimeout(() => {
                navigate('/login');
            }, 1000);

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

            notifyError(errorMessage);
        }
    };

    return (
        <div className="signup-window">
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
            <div className="signup-container">

                <form className="signup-form" onSubmit={handleSubmit(onSubmit)}>
                    <Box sx={{width: '100%', textAlign: 'center', mb: 2}}>
                        <Typography variant="h4" component="h1" gutterBottom sx={{color: 'white', fontWeight: 'bold'}}>
                            Create an Account
                        </Typography>
                        <Typography variant="subtitle1" sx={{color: 'grey.500'}}>
                            Already have an account? <a href="/login"
                                                        style={{color: '#45a29e', textDecoration: 'none'}}>Login.</a>
                        </Typography>
                    </Box>

                    <StyledTextField
                        label="Username"
                        {...register("username")}
                        error={!!errors.username}
                        helperText={errors.username?.message}
                    />

                    <StyledTextField
                        label="Full Name"
                        {...register("name")}
                        error={!!errors.name}
                        helperText={errors.name?.message}
                    />

                    <StyledTextField
                        label="Age"
                        type="number" // Suggest adding type="number" for proper HTML5 behavior
                        {...register("age")}
                        error={!!errors.age}
                        helperText={errors.age?.message}
                    />

                    <StyledTextField
                        label="Address"
                        {...register("address")}
                        error={!!errors.address}
                        helperText={errors.address?.message}
                    />

                    <PasswordField
                        {...register("password")}
                        error={!!errors.password}
                        helperText={errors.password?.message}
                    />

                    <Button
                        type="submit"
                        variant="contained"
                        fullWidth
                        disabled={isSubmitting}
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
                        {isSubmitting ? <CircularProgress size={24} sx={{color: 'white'}}/> : 'Sign Up'}
                    </Button>
                </form>
            </div>
        </div>
    );
}