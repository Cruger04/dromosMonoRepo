import axios from "axios";

// No monorepo a API está no mesmo endereço do site: sem VITE_API_URL, usa o caminho relativo /api/v1/
export const BASE_URL = import.meta.env.VITE_API_URL ?? '/api/v1/'

const axiosClient = axios.create({
    baseURL: BASE_URL,
});

axiosClient.defaults.withCredentials = true
axiosClient.defaults.withXSRFToken = true;
axiosClient.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

axiosClient.interceptors.request.use((config) => {
    config.headers.Accept = "application/json";
    return config;
});

axiosClient.interceptors.response.use(
    (response) => {return response},
    (error) => {
        console.error('Axios:', error)
        throw error;
    }
);


export {axiosClient};