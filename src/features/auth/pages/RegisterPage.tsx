import { Link, useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { Button, Input, Typography, message } from 'antd';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { useAppDispatch } from '@/app/store';
import { useRegisterMutation } from '@/features/auth/api/authApi';
import { setCredentials } from '@/features/auth/slice/authSlice';
import {
  registerSchema,
  type RegisterFormValues,
} from '@/features/auth/schemas/authSchemas';
import { ROUTES } from '@/shared/constants';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import styles from './authPages.module.scss';

function getErrorMessage(error: unknown): string {
  const err = error as FetchBaseQueryError;
  if (err.data && typeof err.data === 'object' && 'message' in err.data) {
    return String((err.data as { message: string }).message);
  }
  return 'Unable to create your account. Please try again.';
}

export default function RegisterPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [register, { isLoading }] = useRegisterMutation();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const response = await register({
        email: values.email,
        password: values.password,
        firstName: values.firstName,
        lastName: values.lastName,
      }).unwrap();
      dispatch(setCredentials(response));
      navigate(ROUTES.home, { replace: true });
    } catch (error) {
      message.error(getErrorMessage(error));
    }
  });

  return (
    <>
      <PageMeta
        title="Create account"
        description="Join NovaCart to save favorites, track orders, and checkout faster."
      />

      <motion.div
        className={styles.page}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <div className={styles.header}>
          <Typography.Title level={2} className={styles.title}>
            Create account
          </Typography.Title>
          <p className={styles.subtitle}>
            Start with the essentials. You can refine your profile after signing up.
          </p>
        </div>

        <form className={styles.form} onSubmit={onSubmit} noValidate>
          <div className={styles.field}>
            <label htmlFor="register-first-name">First name</label>
            <Controller
              name="firstName"
              control={control}
              render={({ field }) => (
                <Input {...field} id="register-first-name" size="large" autoComplete="given-name" />
              )}
            />
            {errors.firstName && (
              <p className={styles.error}>{errors.firstName.message}</p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="register-last-name">Last name</label>
            <Controller
              name="lastName"
              control={control}
              render={({ field }) => (
                <Input {...field} id="register-last-name" size="large" autoComplete="family-name" />
              )}
            />
            {errors.lastName && (
              <p className={styles.error}>{errors.lastName.message}</p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="register-email">Email</label>
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  id="register-email"
                  size="large"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                />
              )}
            />
            {errors.email && <p className={styles.error}>{errors.email.message}</p>}
          </div>

          <div className={styles.field}>
            <label htmlFor="register-password">Password</label>
            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <Input.Password
                  {...field}
                  id="register-password"
                  size="large"
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                />
              )}
            />
            {errors.password && (
              <p className={styles.error}>{errors.password.message}</p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="register-confirm-password">Confirm password</label>
            <Controller
              name="confirmPassword"
              control={control}
              render={({ field }) => (
                <Input.Password
                  {...field}
                  id="register-confirm-password"
                  size="large"
                  autoComplete="new-password"
                  placeholder="Repeat your password"
                />
              )}
            />
            {errors.confirmPassword && (
              <p className={styles.error}>{errors.confirmPassword.message}</p>
            )}
          </div>

          <div className={styles.actions}>
            <Button type="primary" htmlType="submit" size="large" block loading={isLoading}>
              Create account
            </Button>
          </div>
        </form>

        <p className={styles.footerText}>
          Already have an account?{' '}
          <Link to={ROUTES.login} className={styles.link}>
            Sign in
          </Link>
        </p>
      </motion.div>
    </>
  );
}
