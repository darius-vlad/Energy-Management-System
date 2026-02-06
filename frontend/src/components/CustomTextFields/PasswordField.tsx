import React from 'react';
import {
    Box,
    FormControl,
    FormHelperText, // 1. Import FormHelperText
    IconButton,
    InputAdornment,
    InputLabel,
    OutlinedInput,
    type OutlinedInputProps
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";


// 2. Update the props type to include helperText
type PasswordFieldProps = Omit<OutlinedInputProps, 'type'> & {
    helperText?: React.ReactNode;
};

// 3. Destructure helperText and error from the props
const PasswordField: React.FC<PasswordFieldProps> = ({value, onChange, error, helperText, ...props}) => {

    const [showPassword, setShowPassword] = React.useState<boolean>(false);

    const handleClickShowPassword = () => setShowPassword((show) => !show);

    const handleMouseDownPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
    };

    return (
        <Box bgcolor="#1f2833" borderRadius='12px' width="100%">
            {/* 4. Pass the 'error' prop to FormControl to style the label and helper text correctly */}
            <FormControl fullWidth variant="outlined" error={error}>
                <InputLabel
                    htmlFor="outlined-adornment-password"
                    sx={{
                        color: 'white',
                        '&.Mui-focused': {
                            color: 'white'
                        }
                    }}
                >
                    Password
                </InputLabel>
                <OutlinedInput
                    id="outlined-adornment-password"
                    type={showPassword ? 'text' : 'password'}
                    label="Password"
                    value={value}
                    onChange={onChange}
                    // The 'error' prop is already passed via {...props}, but being explicit is fine too
                    error={error}
                    sx={{
                        color: 'white',
                        '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'transparent'
                        },
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'transparent'
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'white'
                        },
                        '& .MuiInputBase-input:-webkit-autofill': {
                            '-webkit-box-shadow': '0 0 0 1000px #1f2833 inset',
                            '-webkit-text-fill-color': 'white',
                            borderRadius: 'inherit',
                        },
                    }}
                    endAdornment={
                        <InputAdornment position="end">
                            <IconButton
                                aria-label={showPassword ? 'hide password' : 'show password'}
                                onClick={handleClickShowPassword}
                                onMouseDown={handleMouseDownPassword}
                                edge="end"
                                sx={{color: "white"}}
                            >
                                {showPassword ? <VisibilityOff/> : <Visibility/>}
                            </IconButton>
                        </InputAdornment>
                    }
                    {...props}
                />
                {/* 5. Conditionally render the FormHelperText component */}
                {/* It will automatically be styled red when the error prop is true */}
                {helperText && <FormHelperText sx={{color: '#d32f2f', marginLeft: '14px'}}>{helperText}</FormHelperText>}
            </FormControl>
        </Box>
    );
};

export default PasswordField;