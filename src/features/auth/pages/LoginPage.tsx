import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { Button, Input, Typography, message } from 'antd';
import { useAppDispatch } from '@/app/store';
import { useLoginMutation } from '@/features/auth/api/authApi';
import { setCredentials } from '@/features/auth/slice/authSlice';
import { loginSchema, type LoginFormValues } from '@/features/auth/schemas/authSchemas';
import { ROUTES } from '@/shared/constants';
import { env } from '@/shared/config/env';
import { DEMO_CREDENTIALS } from '@/mocks/data';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import {
  getApiErrorCode,
  getApiErrorEmail,
  getApiErrorMessage,
} from '@/shared/utils/getApiErrorMessage';
import styles from './authPages.module.scss';

interface AuthRedirectState {
  from?: string;
}

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [login, { isLoading }] = useLoginMutation();

  const redirectTo =
    (location.state as AuthRedirectState | null)?.from ?? ROUTES.home;

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const fillDemo = (type: 'customer' | 'admin') => {
    const credentials = DEMO_CREDENTIALS[type];
    setValue('email', credentials.email, { shouldValidate: true });
    setValue('password', credentials.password, { shouldValidate: true });
  };

  const onSubmit = handleSubmit(async (values) => {
    try {
      const response = await login(values).unwrap();
      dispatch(setCredentials(response));
      navigate(redirectTo, { replace: true });
    } catch (error) {
      if (getApiErrorCode(error) === 'EMAIL_NOT_VERIFIED') {
        const email = getApiErrorEmail(error) || values.email;
        navigate(`${ROUTES.verifyEmail}?email=${encodeURIComponent(email)}`, {
          replace: true,
        });
        return;
      }
      message.error(
        getApiErrorMessage(
          error,
          'Unable to sign in. Check your credentials and try again.',
        ),
      );
    }
  });

  return (
    <>
      <PageMeta
        title="Sign in"
        description="Sign in to your NovaCart account to track orders and manage your profile."
      />

      <motion.div
        className={styles.page}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <div className={styles.header}>
          <Typography.Title level={2} className={styles.title}>
            Sign in
          </Typography.Title>
          <p className={styles.subtitle}>
            Welcome back. Enter your details to continue shopping.
          </p>
        </div>

        <form className={styles.form} onSubmit={onSubmit} noValidate>
          <div className={styles.field}>
            <label htmlFor="login-email">Email</label>
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  id="login-email"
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
            <label htmlFor="login-password">Password</label>
            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <Input.Password
                  {...field}
                  id="login-password"
                  size="large"
                  autoComplete="current-password"
                  placeholder="Your password"
                />
              )}
            />
            {errors.password && (
              <p className={styles.error}>{errors.password.message}</p>
            )}
          </div>

          <Typography.Paragraph
            className={styles.footerText}
            style={{ textAlign: 'left' }}
          >
            <Link to={ROUTES.forgotPassword} className={styles.link}>
              Forgot password?
            </Link>
          </Typography.Paragraph>

          <div className={styles.actions}>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              loading={isLoading}
            >
              Sign in
            </Button>
          </div>
        </form>

        {env.useMock ? (
          <div>
            <Typography.Text type="secondary">Quick fill demo accounts</Typography.Text>
            <div className={styles.demoRow}>
              <Button size="small" onClick={() => fillDemo('customer')}>
                Customer demo
              </Button>
              <Button size="small" onClick={() => fillDemo('admin')}>
                Admin demo
              </Button>
            </div>
          </div>
        ) : null}

        <p className={styles.footerText}>
          New to NovaCart?{' '}
          <Link to={ROUTES.register} className={styles.link}>
            Create an account
          </Link>
        </p>
      </motion.div>
    </>
  );
}
