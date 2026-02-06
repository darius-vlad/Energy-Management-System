import axios from "axios"
import type {UserCreationInterface} from "../models/user-models/UserCreationInterface.ts"


const API_URL = "http://localhost";

export const signup = async (userData: UserCreationInterface) => {
    const signupUrl = `${API_URL}/auth/signup`;
    return axios.post(signupUrl, userData);
};

export const logout = async () => {

    const logoutUrl = `${API_URL}/auth/logout`
    return axios.post(logoutUrl, {}, { withCredentials: true });
}

export const login = (credentials: { username: string; password: string }) => {
    const loginEndpoint = `${API_URL}/auth/login`;
    return axios.post(loginEndpoint, credentials,
        {
            headers: {"Content-Type": "application/json"},
            withCredentials: true,
        });
};


