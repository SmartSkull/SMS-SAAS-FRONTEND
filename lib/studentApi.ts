import axios, { AxiosError } from 'axios';
import { studentAuth, type StudentHubUser } from './studentAuth';

export const studentApi = axios.create({ baseURL: '/api', timeout: 20000 });

studentApi.interceptors.request.use((config) => {
  const token = studentAuth.getToken();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshing: Promise<string | null> | null = null;

async function refreshSession(): Promise<string | null> {
  const refreshToken = studentAuth.getRefreshToken();
  if (!refreshToken) return null;
  if (!refreshing) {
    refreshing = axios
      .post('/api/v1/student-auth/refresh', { refreshToken })
      .then((res) => {
        const data = res.data?.data;
        if (!data?.token) return null;
        studentAuth.setSession(data.token, data.refreshToken, data.user);
        return data.token as string;
      })
      .catch(() => null)
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

const AUTH_ENDPOINTS = [
  '/v1/student-auth/login',
  '/v1/student-auth/register',
  '/v1/student-auth/refresh',
  '/v1/student-auth/verify-email',
  '/v1/student-auth/resend-verification',
  '/v1/student-auth/forgot-password',
  '/v1/student-auth/reset-password',
];

studentApi.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original: any = error.config;
    const status = error.response?.status;
    const url: string = original?.url ?? '';
    const isAuthCall = AUTH_ENDPOINTS.some(path => url.includes(path));

    if (status === 401 && original && !original._retry && !isAuthCall) {
      original._retry = true;
      const token = await refreshSession();
      if (token) {
        original.headers = original.headers ?? {};
        original.headers.Authorization = `Bearer ${token}`;
        return studentApi(original);
      }
      studentAuth.clear();
      if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/hub/login')) {
        window.location.href = '/hub/login';
      }
    }
    return Promise.reject(error);
  },
);

export function studentErrorMessage(err: any, fallback = 'Something went wrong. Please try again.'): string {
  const data = err?.response?.data;
  if (Array.isArray(data?.message) && data.message.length) return String(data.message[0]);
  if (typeof data?.message === 'string') return data.message;
  if (typeof err?.message === 'string' && err.message !== 'Network Error') return err.message;
  return fallback;
}

export const studentAuthApi = {
  register: (payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    classLevel: string;
    state: string;
    schoolName?: string;
  }) => studentApi.post('/v1/student-auth/register', payload),

  verifyEmail: (payload: { email: string; code: string }) =>
    studentApi.post('/v1/student-auth/verify-email', payload),

  resendVerification: (email: string) =>
    studentApi.post('/v1/student-auth/resend-verification', { email }),

  login: (email: string, password: string) =>
    studentApi.post('/v1/student-auth/login', { email, password }),

  logout: (refreshToken: string) =>
    studentApi.post('/v1/student-auth/logout', { refreshToken }),

  forgotPassword: (email: string) =>
    studentApi.post('/v1/student-auth/forgot-password', { email }),

  resetPassword: (payload: { email: string; code: string; password: string }) =>
    studentApi.post('/v1/student-auth/reset-password', payload),

  me: () => studentApi.get('/v1/student-auth/me'),
};

export const studentProfileApi = {
  get: () => studentApi.get('/v1/student/profile'),
  update: (payload: {
    firstName?: string;
    lastName?: string;
    schoolName?: string;
    classLevel?: string;
    state?: string;
  }) => studentApi.patch('/v1/student/profile', payload),
};

export type { StudentHubUser };
