import axios from 'axios';
import type {DeviceUpdateInterface} from '../models/device-models/DeviceUpdateInterface';
import type {DeviceCreationInterface} from "../models/device-models/DeviceCreationInterface.ts";

const API_URL = "http://localhost";
const apiClient = axios.create({baseURL: API_URL});

const getToken = () => {
    const token = localStorage.getItem('jwtToken');
    if (!token) throw new Error('Not authorized: No token found.');
    return token;
};

export const createDevice = async (deviceData: DeviceCreationInterface) => {
    const token = getToken();
    return apiClient.post('/device', deviceData, {
        headers: {'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json'},
    });
};


export const deleteDevice = async (deviceId: string) => {
    const token = getToken();
    return apiClient.delete(`/device/${deviceId}`, {
        headers: {'Authorization': `Bearer ${token}`},
    });
};


export const getDeviceDetails = async (deviceId: string) => {
    const token = getToken();
    const response = await apiClient.get(`/device/${deviceId}`, {
        headers: {'Authorization': `Bearer ${token}`},
    });
    return response.data;
};

export const updateDevice = async (deviceId: string, deviceData: DeviceUpdateInterface) => {
    const token = getToken();
    return apiClient.put(`/device/${deviceId}`, deviceData, {
        headers: {'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json'},
    });
};


export const assignDeviceToUser = (userId: string, deviceId: string) => {
    const token = getToken();

    const assignUrl = `/device/assign/${userId}/${deviceId}`;

    return apiClient.post(assignUrl, {}, {
        headers: {'Authorization': `Bearer ${token}`},
    });

};


export const unassignDeviceToUser = (userId: string, deviceId: string) => {
    const token = getToken();

    const unassignUrl = `/device/unassign/${userId}/${deviceId}`;

    return apiClient.post(unassignUrl, {}, {
        headers: {'Authorization': `Bearer ${token}`},
    });

};




