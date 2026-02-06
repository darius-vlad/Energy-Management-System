import * as yup from 'yup';

export const userEditSchema = yup.object().shape({
    name: yup.string()
        .trim()
        .required('Name is required.')
        .max(100, 'Name too long.'),
    age: yup.number()
        .typeError('Age must be a valid number.') // Handles cases where input is not a number
        .required('Age is required.')
        .positive('Age must be a positive number.')
        .integer('Age must be an integer.').min(18, 'You must be at least 18 years old.').max(100,'Maximum age is 100.'),
    address: yup.string()
        .trim()
        .required('Address is required.')
        .max(200, 'Address name is too long.'),
});

