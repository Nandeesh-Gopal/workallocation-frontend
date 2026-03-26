import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api';

console.log('Environment variable EXPO_PUBLIC_API_URL:', process.env.EXPO_PUBLIC_API_URL);

// Handle Android Emulator localhost
const getBaseUrl = () => {
    // If user explicitly set a non-localhost IP (like 192.168.x.x), use it directly
    if (!API_URL.includes('localhost')) {
        return API_URL;
    }
    // Only swap for 10.0.2.2 if we are on Android and using localhost
    if (Platform.OS === 'android') {
        const url = API_URL.replace('localhost', '10.0.2.2');
        console.log('Mapped localhost to 10.0.2.2 for Android');
        return url;
    }
    return API_URL;
};

const baseUrl = getBaseUrl();
console.log('Final API Base URL:', baseUrl);

const api = axios.create({
    baseURL: baseUrl,
    timeout: 10000, // 10 seconds timeout
    headers: {
        'Content-Type': 'application/json',
    },
});

// Finance
export const getTransactions = async () => {
    const response = await api.get('/finance');
    return response.data;
};

export const createTransaction = async (data: any) => {
    const response = await api.post('/finance', data);
    return response.data;
};

export const deleteTransaction = async (id: string) => {
    const response = await api.delete(`/finance/${id}`);
    return response.data;
};

// Wages
export const getWageRules = async () => {
    const response = await api.get('/wages/rules');
    return response.data;
};

export const createWageRule = async (data: any) => {
    const response = await api.post('/wages/rules', data);
    return response.data;
};

export const calculateWages = async (data: any) => {
    const response = await api.post('/wages/calculate', data);
    return response.data;
};

export const getMyWageHistory = async () => {
    const response = await api.get('/wages/my-history');
    return response.data;
};

export const getUnpaidWages = async (employeeId: string) => {
    if (!employeeId) return null;
    const response = await api.get(`/wages/unpaid/${encodeURIComponent(employeeId)}`);
    return response.data;
};

export const getAllWageRecords = async () => {
    const response = await api.get('/wages/all-records');
    return response.data;
};

api.interceptors.request.use(
    async (config) => {
        const token = await SecureStore.getItemAsync('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error('API Response Error:', error?.message);
        if (error?.response) {
            // Server responded with non-2xx code
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data));
        } else if (error?.request) {
            // Request made but no response
            console.error('Network Error - No response from server. Check IP and Firewall.');
        }
        return Promise.reject(error);
    }
);

export default api;
