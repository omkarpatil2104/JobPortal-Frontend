import axios from 'axios';

// export const baseURL= 'http://148.72.245.102:8082';
// export const baseURL= 'http://147.93.31.4:8090';
export const baseURL= 'http://192.168.0.232:8090'


export const httpClient = axios.create({
    baseURL,
});

export default httpClient;