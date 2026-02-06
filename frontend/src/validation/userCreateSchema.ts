import * as yup from 'yup';

export const userCreateSchema = yup.object().shape({
    username: yup.string()
        .trim()
        .min(4, 'Username must be at least 4 characters long.')
        .required('Username is required.'),
    password: yup.string()
        .min(8, 'Password must be at least 8 characters long.')
        .required('Password is required.'),
    name: yup.string()
        .trim()
        .required('Name is required.'),
    address: yup.string()
        .trim()
        .required('Address is required.'),
    age: yup.number()
        .typeError('Age must be a valid number.')
        .required('Age is required.')
        .positive('Age must be a positive number.')
        .integer('Age must be an integer.')
        .min(18,'Age must be above 18')
        .max(100,'Age must be under 100'),
});