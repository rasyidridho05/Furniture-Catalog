import type { AuthUser, LoginResponse, RegisterResponse } from '../types/auth';
import { apiRequest } from './apiClient';

export const loginApi = (email: string, password: string) =>
  apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

export const registerApi = (name: string, email: string, password: string) =>
  apiRequest<RegisterResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });

export const getMeApi = () =>
  apiRequest<AuthUser>('/auth/me', {
    withAuth: true,
  });
