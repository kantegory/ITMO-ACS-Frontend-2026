import axios from 'axios';
import { useSession } from './useSession.js';

const client = axios.create({ baseURL: '/api' });

export function useApi() {
  const { session, signOut } = useSession();

  async function request(config) {
    const token = session.value?.accessToken;

    try {
      const response = await client.request({
        ...config,
        headers: token ? { Authorization: 'Bearer ' + token } : undefined,
      });
      return response.data;
    } catch (error) {
      if (error.response?.status === 401 && token === session.value?.accessToken) signOut();
      throw error;
    }
  }

  return {
    get: (url, params, signal) => request({ method: 'get', url, params, signal }),
    post: (url, data) => request({ method: 'post', url, data }),
  };
}
