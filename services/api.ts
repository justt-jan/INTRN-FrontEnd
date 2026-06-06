import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// Base URL for the backend API, falling back to production if not specified in environment
const BASE_URL = process.env.EXPO_PUBLIC_BACKEND_URL || 'https://intrn-backend-production.up.railway.app';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface AuthResponse {
  access_token: string;
  // Included if the backend response returns user object or additional data
  academic_level?: string | null;
}

export interface UserProfile {
  id: string;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
  username?: string | null;
  academic_level: string | null;
  interests?: string[];
  hobbies?: string[];
  preferred_format?: string | null;
}

/**
 * Sign up a new user using email & password.
 * 
 * NOTE: The backend's /auth/signup endpoint currently accepts email, password, 
 * academic_level, interests, hobbies, and preferred_format.
 * The 'full_name' field collected on the Sign Up form is stored locally in the UI 
 * and not sent to this endpoint, as it is not currently supported by the backend schema.
 */
export async function authSignup(email: string, password: string): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>('/auth/signup', {
    email,
    password,
    academic_level: null,
    interests: [],
    hobbies: [],
    preferred_format: null,
  });
  return response.data;
}

/**
 * Log in an existing user using email & password.
 */
export async function authLogin(email: string, password: string): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>('/auth/login', {
    email,
    password,
  });
  return response.data;
}

/**
 * Exchange a Google OAuth ID Token for an access token.
 */
export async function authGoogle(idToken: string): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>('/auth/google', {
    id_token: idToken,
  });
  return response.data;
}

/**
 * Fetch the authenticated user's profile information.
 */
export async function authMe(token: string): Promise<UserProfile> {
  const response = await apiClient.get<UserProfile>('/auth/me', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
}

export interface ProfileData {
  academic_level: 'university' | 'high_school' | null;
  interests: string[];
  hobbies: string[];
  preferred_format: string;
  graduation_year: number;
  country: string | null;
  city: string | null;
  field: string | null;
}

/**
 * Update the authenticated user's profile fields.
 */
export async function authUpdateProfile(token: string, profileData: ProfileData): Promise<any> {
  const response = await apiClient.patch('/auth/profile', profileData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
}

// Request interceptor to attach bearer token automatically
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error fetching auth token from SecureStore', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const api = apiClient;

// Personalized feed (logged-in users, "Picked For You")
export const getFeed = (page = 1) =>
  api.get('/api/feed', { params: { page } });

// Filtered listings by field
export const getListings = (field: string, page = 1) =>
  api.get('/api/listings', { params: { field, page } });

// Record a swipe
export const recordSwipe = (listing_id: string, direction: 'left' | 'right') =>
  api.post('/api/swipes', { listing_id, direction });

// Apply — logs click, returns redirect URL
export const applyToListing = (listing_id: string) =>
  api.get<{ redirect_url: string }>(`/api/apply/${listing_id}`);

// Get current user profile
export const getMe = () =>
  api.get<UserProfile>('/auth/me');

// Get shortlist
export const getShortlist = () =>
  api.get('/api/shortlist');

// Logout
export const logout = () =>
  api.post('/auth/logout');
