import Cookies from 'js-cookie';

const KEYS = {
  TOKEN: 'sh_token',
  REFRESH: 'sh_refresh',
  USER: 'sh_user',
} as const;

export type StudentHubUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  schoolName: string;
  classLevel: string;
  state: string;
};

export const studentAuth = {
  setSession(token: string, refreshToken: string, user: StudentHubUser) {
    Cookies.set(KEYS.TOKEN, token, { expires: 1, sameSite: 'lax', path: '/' });
    Cookies.set(KEYS.REFRESH, refreshToken, { expires: 30, sameSite: 'lax', path: '/' });
    Cookies.set(KEYS.USER, JSON.stringify(user), { expires: 30, sameSite: 'lax', path: '/' });
  },
  getToken(): string {
    return Cookies.get(KEYS.TOKEN) ?? '';
  },
  getRefreshToken(): string {
    return Cookies.get(KEYS.REFRESH) ?? '';
  },
  getUser(): StudentHubUser | null {
    try {
      const raw = Cookies.get(KEYS.USER);
      return raw ? (JSON.parse(raw) as StudentHubUser) : null;
    } catch {
      return null;
    }
  },
  isLoggedIn(): boolean {
    return !!Cookies.get(KEYS.TOKEN);
  },
  clear() {
    Cookies.remove(KEYS.TOKEN, { path: '/' });
    Cookies.remove(KEYS.REFRESH, { path: '/' });
    Cookies.remove(KEYS.USER, { path: '/' });
  },
};
