import { baseApi } from '@/app/api/baseApi';
import { unwrapAuthResponse, unwrapUser } from '@/shared/api/normalize';
import type { AuthResponse, User } from '@/shared/types';

type MessageResponse = {
  message?: string;
  email?: string;
  requiresVerification?: boolean;
  alreadyVerified?: boolean;
};

const unwrapMessage = (response: unknown): MessageResponse => {
  if (response && typeof response === 'object' && 'data' in response) {
    const envelope = response as { message?: string; data?: MessageResponse | null };
    return {
      message: envelope.message,
      ...(envelope.data && typeof envelope.data === 'object' ? envelope.data : {}),
    };
  }
  return (response as MessageResponse) ?? {};
};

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
      {
        email: string;
        requiresVerification: boolean;
        message?: string;
      },
      {
        email: string;
        password: string;
        firstName: string;
        lastName: string;
      }
    >({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
      transformResponse: (response: unknown) => {
        const payload = unwrapMessage(response);
        return {
          email: String(payload.email || ''),
          requiresVerification: Boolean(payload.requiresVerification ?? true),
          message: payload.message,
        };
      },
      invalidatesTags: ['Auth'],
    }),
    forgotPassword: builder.mutation<MessageResponse, { email: string }>({
      query: (body) => ({ url: '/auth/forgot-password', method: 'POST', body }),
      transformResponse: unwrapMessage,
    }),
    resetPassword: builder.mutation<
      MessageResponse,
      { token: string; password: string }
    >({
      query: (body) => ({ url: '/auth/reset-password', method: 'POST', body }),
      transformResponse: unwrapMessage,
    }),
    resendVerification: builder.mutation<MessageResponse, { email: string }>({
      query: (body) => ({
        url: '/auth/resend-verification',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapMessage,
    }),
    verifyEmail: builder.mutation<AuthResponse, { token: string }>({
      query: (body) => ({ url: '/auth/verify-email', method: 'POST', body }),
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

export const {
  useLoginMutation,
  useRegisterMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useResendVerificationMutation,
  useVerifyEmailMutation,
  useGetMeQuery,
} = authApi;
