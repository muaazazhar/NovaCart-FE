import { baseApi } from '@/app/api/baseApi';
import { unwrapAuthResponse, unwrapUser } from '@/shared/api/normalize';
import type { AuthResponse, User } from '@/shared/types';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<
      AuthResponse,
      { email: string; password: string }
    >({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
      transformResponse: unwrapAuthResponse,
      invalidatesTags: ['Auth'],
    }),
    register: builder.mutation<
      AuthResponse,
      {
        email: string;
        password: string;
        firstName: string;
        lastName: string;
      }
    >({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
      transformResponse: unwrapAuthResponse,
      invalidatesTags: ['Auth'],
    }),
    getMe: builder.query<User, void>({
      query: () => '/auth/me',
      transformResponse: unwrapUser,
      providesTags: ['Auth'],
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation, useGetMeQuery } =
  authApi;
