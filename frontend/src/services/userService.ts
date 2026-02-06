import axios from 'axios';
import type {UserUpdateInterface} from "../models/user-models/UserUpdateInterface.ts";


const API_URL = "http://localhost";


const apiClient = axios.create({
    baseURL: API_URL,
});


export const deleteUser = async (userId: string) => {

    const token = localStorage.getItem('jwtToken');

    if (!token) {
        throw new Error('Not authorized: No token found.');
    }


    const deleteUrl = `/people/${userId}`;
    return apiClient.delete(deleteUrl, {
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });
};


export const getUserDetails = async (userId: string) => {
    const token = localStorage.getItem('jwtToken');

    if (!token) {
        throw new Error('Not authorized: No token found.');
    }

    const detailsUrl = `/people/${userId}`;
    const response = await apiClient.get(detailsUrl, {
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });
    return response.data;
};


export const updateUser = async (userId: string, userData: UserUpdateInterface) => {
    const token = localStorage.getItem('jwtToken');

    if (!token) {
        throw new Error('Not authorized: No token found.');
    }

    const updateUrl = `/people/${userId}`;
    return apiClient.put(updateUrl, userData, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });
};