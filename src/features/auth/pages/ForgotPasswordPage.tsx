import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { Button, Input, Typography, message } from 'antd';
import { useForgotPasswordMutation } from '@/features/auth/api/authApi';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '@/features/auth/schemas/authSchemas';
import { ROUTES } from '@/shared/constants';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { getApiErrorMessage } from '@/shared/utils/getApiErrorMessage';
import styles from './authPages.module.scss';

export default function ForgotPasswordPage() {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await forgotPassword({ email: values.email }).unwrap();
      setSubmittedEmail(values.email);
    } catch (error) {
      message.error(
        getApiErrorMessage(error, 'Unable to send reset email right now.'),
      );
    }
  });

  return (
    <>
      <PageMeta
        title="Reset password"
        description="Request a password reset link for your NovaCart account."
      />

      <motion.div
        className={styles.page}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <div className={styles.header}>
          <Typography.Title level={2} className={styles.title}>
            Reset password
          </Typography.Title>
          <p className={styles.subtitle}>
            Enter your email and we&apos;ll send reset instructions if an account exists.
          </p>
        </div>

        {submittedEmail ? (
          <div className={styles.successBox}>
            If an account exists for <strong>{submittedEmail}</strong>, you&apos;ll receive
            password reset instructions shortly. Check your inbox and spam folder.
          </div>
        ) : (
          <form className={styles.form} onSubmit={onSubmit} noValidate>
            <div className={styles.field}>
              <label htmlFor="forgot-email">Email</label>
              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="forgot-email"
                    size="large"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                  />
                )}
              />
              {errors.email && <p className={styles.error}>{errors.email.message}</p>}
            </div>

            <div className={styles.actions}>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                block
                loading={isLoading}
              >
                Send reset link
              </Button>
            </div>
          </form>
        )}

        <p className={styles.footerText}>
          Remembered your password?{' '}
          <Link to={ROUTES.login} className={styles.link}>
            Back to sign in
          </Link>
        </p>
      </motion.div>
    </>
  );
}
