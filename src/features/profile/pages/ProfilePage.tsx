import { z } from 'zod';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Avatar, Button, Input, Skeleton } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { updateUser } from '@/features/auth/slice/authSlice';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { notify } from '@/shared/components/feedback/notify';
import type { Address } from '@/shared/types';
import { getInitials } from '@/shared/utils/format';
import styles from './profilePage.module.scss';

const profileSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.email('Enter a valid email address'),
  phone: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const MOCK_ADDRESSES: Address[] = [
  {
    id: 'addr-home',
    label: 'Home',
    line1: '742 Evergreen Terrace',
    line2: 'Apt 4B',
    city: 'San Francisco',
    state: 'CA',
    postalCode: '94102',
    country: 'United States',
    isDefault: true,
  },
  {
    id: 'addr-work',
    label: 'Work',
    line1: '100 Market Street',
    line2: 'Floor 12',
    city: 'San Francisco',
    state: 'CA',
    postalCode: '94105',
    country: 'United States',
  },
];

export default function ProfilePage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
    },
  });

  const onSubmit = handleSubmit((values) => {
    dispatch(updateUser(values));
    notify.success('Profile updated');
  });

  if (!user) {
    return (
      <div className="container section">
        <Skeleton active avatar paragraph={{ rows: 6 }} />
      </div>
    );
  }

  return (
    <>
      <PageMeta
        title="Profile"
        description="Manage your NovaCart account details and saved addresses."
      />

      <div className="container section">
        <PageHeader
          title="Your profile"
          description="Update contact details and review saved addresses."
        />

        <div className={styles.layout}>
          <aside className={`${styles.profileCard} glass`}>
            <Avatar size={80} src={user.avatar}>
              {getInitials(user.firstName, user.lastName)}
            </Avatar>
            <h2 className={styles.profileName}>
              {user.firstName} {user.lastName}
            </h2>
            <p className="text-muted">{user.email}</p>
            <p className="text-muted" style={{ fontSize: '0.875rem', textTransform: 'capitalize' }}>
              {user.role} account
            </p>
          </aside>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <section className={`${styles.formSection} glass`}>
              <h2 style={{ fontSize: '1.0625rem', fontWeight: 700 }}>
                <UserOutlined style={{ marginRight: '0.5rem' }} />
                Personal information
              </h2>
              <form onSubmit={onSubmit} noValidate>
                <div className={`${styles.fieldGrid} ${styles.fieldGridTwo}`}>
                  <div className={styles.field}>
                    <label htmlFor="profile-first-name">First name</label>
                    <Controller
                      name="firstName"
                      control={control}
                      render={({ field }) => (
                        <Input {...field} id="profile-first-name" size="large" />
                      )}
                    />
                    {errors.firstName ? (
                      <span className={styles.error}>{errors.firstName.message}</span>
                    ) : null}
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="profile-last-name">Last name</label>
                    <Controller
                      name="lastName"
                      control={control}
                      render={({ field }) => (
                        <Input {...field} id="profile-last-name" size="large" />
                      )}
                    />
                    {errors.lastName ? (
                      <span className={styles.error}>{errors.lastName.message}</span>
                    ) : null}
                  </div>
                </div>
                <div className={`${styles.fieldGrid} ${styles.fieldGridTwo}`} style={{ marginTop: '1rem' }}>
                  <div className={styles.field}>
                    <label htmlFor="profile-email">Email</label>
                    <Controller
                      name="email"
                      control={control}
                      render={({ field }) => (
                        <Input {...field} id="profile-email" type="email" size="large" />
                      )}
                    />
                    {errors.email ? (
                      <span className={styles.error}>{errors.email.message}</span>
                    ) : null}
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="profile-phone">Phone</label>
                    <Controller
                      name="phone"
                      control={control}
                      render={({ field }) => (
                        <Input {...field} id="profile-phone" size="large" />
                      )}
                    />
                  </div>
                </div>
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  disabled={!isDirty}
                  style={{ marginTop: '1.25rem' }}
                >
                  Save changes
                </Button>
              </form>
            </section>

            <section className={`${styles.formSection} glass`}>
              <h2 style={{ fontSize: '1.0625rem', fontWeight: 700 }}>Saved addresses</h2>
              <div className={styles.addressList}>
                {MOCK_ADDRESSES.map((address) => (
                  <article key={address.id} className={styles.addressCard}>
                    <p className={styles.addressLabel}>
                      {address.label}
                      {address.isDefault ? ' · Default' : ''}
                    </p>
                    <p className={styles.addressText}>
                      {address.line1}
                      {address.line2 ? `, ${address.line2}` : ''}
                      <br />
                      {address.city}, {address.state} {address.postalCode}
                      <br />
                      {address.country}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
