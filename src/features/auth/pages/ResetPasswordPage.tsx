import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { Button, Input, Typography, message } from 'antd';
import { useResetPasswordMutation } from '@/features/auth/api/authApi';
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from '@/features/auth/schemas/authSchemas';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { ROUTES } from '@/shared/constants';
import { getApiErrorMessage } from '@/shared/utils/getApiErrorMessage';
import styles from './authPages.module.scss';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = (searchParams.get('token') || '').trim();
  const [resetPassword, { isLoading }] = useResetPasswordMutation();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    if (!token) {
      message.error('Missing reset token. Request a new password reset email.');
      return;
    }

    try {
      await resetPassword({ token, password: values.password }).unwrap();
      message.success('Password updated. You can sign in now.');
      navigate(ROUTES.login, { replace: true });
    } catch (error) {
      message.error(
        getApiErrorMessage(error, 'Unable to reset password. Request a new link.'),
      );
    }
  });

  return (
    <>
      <PageMeta
        title="Choose a new password"
        description="Set a new password for your NovaCart account."
      />

      <motion.div
        className={styles.page}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <div className={styles.header}>
          <Typography.Title level={2} className={styles.title}>
            Choose a new password
          </Typography.Title>
          <p className={styles.subtitle}>
            Pick a strong password you have not used on NovaCart before.
          </p>
        </div>

        {!token ? (
          <div className={styles.successBox}>
            This reset link is missing a token. Request a new password reset email.
          </div>
        ) : (
          <form className={styles.form} onSubmit={onSubmit} noValidate>
            <div className={styles.field}>
              <label htmlFor="reset-password">New password</label>
              <Controller
                name="password"
                control={control}
                render={({ field }) => (
                  <Input.Password
                    {...field}
                    id="reset-password"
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
              <label htmlFor="reset-confirm-password">Confirm password</label>
              <Controller
                name="confirmPassword"
                control={control}
                render={({ field }) => (
                  <Input.Password
                    {...field}
                    id="reset-confirm-password"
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
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                block
                loading={isLoading}
              >
                Update password
              </Button>
            </div>
          </form>
        )}

        <p className={styles.footerText}>
          <Link to={ROUTES.forgotPassword} className={styles.link}>
            Request another reset link
          </Link>
        </p>
      </motion.div>
    </>
  );
}
