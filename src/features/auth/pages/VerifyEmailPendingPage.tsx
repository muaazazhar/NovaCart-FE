import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Button, Input, Typography, message } from 'antd';
import { useResendVerificationMutation } from '@/features/auth/api/authApi';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { ROUTES } from '@/shared/constants';
import { getApiErrorMessage } from '@/shared/utils/getApiErrorMessage';
import styles from './authPages.module.scss';

export default function VerifyEmailPendingPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryEmail = useMemo(
    () => (searchParams.get('email') || '').trim().toLowerCase(),
    [searchParams],
  );
  const [emailInput, setEmailInput] = useState(queryEmail);
  const [resendVerification, { isLoading }] = useResendVerificationMutation();
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    setEmailInput(queryEmail);
  }, [queryEmail]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const activeEmail = (queryEmail || emailInput).trim().toLowerCase();

  const onResend = async () => {
    if (!activeEmail || cooldown > 0) {
      message.error('Enter the email address for your account.');
      return;
    }
    try {
      const response = await resendVerification({ email: activeEmail }).unwrap();
      if (response.alreadyVerified) {
        message.success('This email is already verified. You can sign in.');
        navigate(ROUTES.login, { replace: true });
        return;
      }
      if (!queryEmail) {
        setSearchParams({ email: activeEmail }, { replace: true });
      }
      message.success('Verification email sent. Check your inbox.');
      setCooldown(60);
    } catch (error) {
      message.error(
        getApiErrorMessage(error, 'Unable to resend verification email right now.'),
      );
    }
  };

  return (
    <>
      <PageMeta
        title="Verify your email"
        description="Confirm your NovaCart email address to activate your account."
      />

      <motion.div
        className={styles.page}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <div className={styles.header}>
          <Typography.Title level={2} className={styles.title}>
            Verify your email
          </Typography.Title>
          <p className={styles.subtitle}>
            Your account is not verified yet. Please verify first to sign in.
          </p>
        </div>

        {queryEmail ? (
          <div className={styles.successBox}>
            We sent a verification link to <strong>{queryEmail}</strong>. Open that
            email and confirm your address before signing in.
          </div>
        ) : (
          <div className={styles.field}>
            <label htmlFor="verify-email">Email</label>
            <Input
              id="verify-email"
              size="large"
              type="email"
              value={emailInput}
              onChange={(event) => setEmailInput(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>
        )}

        <div className={styles.actions}>
          <Button
            type="primary"
            size="large"
            block
            loading={isLoading}
            disabled={cooldown > 0}
            onClick={() => void onResend()}
          >
            {cooldown > 0
              ? `Resend email in ${cooldown}s`
              : queryEmail
                ? 'Resend verification email'
                : 'Send verification email'}
          </Button>
        </div>

        <p className={styles.footerText}>
          Already verified?{' '}
          <Link to={ROUTES.login} className={styles.link}>
            Back to sign in
          </Link>
        </p>
      </motion.div>
    </>
  );
}
