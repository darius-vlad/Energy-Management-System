import * as yup from 'yup';

export const signupSchema = yup.object({
    username: yup.string()
        .required('Username is required.')
        .min(3, 'Username must be at least 3 characters long.'),

    name: yup.string()
        .required('Full name is required.')
        .max(100, 'Name too long.'),

    age: yup.number()
        .typeError('Age must be a valid number.')
        .required('Age is required.')
        .positive('Age must be a positive number.')
        .integer('Age must be an integer.')
        .min(18, 'You must be at least 18 years old.')
        .max(100,'The maximum age is 100'),

    address: yup.string()
        .required('Address is required.')
        .max(200, 'Address name is too long.'),

    password: yup.string()
        .required('Password is required.')
        .min(8, 'Password must be at least 8 characters long.')
        .matches(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/,
            'Password must contain at least one uppercase letter, one lowercase letter, and one number.'
        ),
}).required();