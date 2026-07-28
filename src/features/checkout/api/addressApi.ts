import { baseApi } from '@/app/api/baseApi';
import { unwrapItem } from '@/shared/api/normalize';

export interface CreateAddressBody {
  type?: 'SHIPPING' | 'BILLING' | 'BOTH';
  label?: string;
  firstName: string;
  lastName: string;
  phone: string;
  street: string;
  street2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}

export interface ServerAddress {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  street: string;
  street2?: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export const addressApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createAddress: builder.mutation<ServerAddress, CreateAddressBody>({
      query: (body) => ({ url: '/addresses', method: 'POST', body }),
      transformResponse: (response: unknown) =>
        unwrapItem<ServerAddress>(response),
    }),
  }),
});

export const { useCreateAddressMutation } = addressApi;
