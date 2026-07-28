import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Button, Typography, message } from 'antd';
import { useAppDispatch } from '@/app/store';
import { useVerifyEmailMutation } from '@/features/auth/api/authApi';
import { setCredentials } from '@/features/auth/slice/authSlice';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { ROUTES } from '@/shared/constants';
import { getApiErrorMessage } from '@/shared/utils/getApiErrorMessage';
import styles from './authPages.module.scss';

export default function VerifyEmailConfirmPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = (searchParams.get('token') || '').trim();
  const [verifyEmail] = useVerifyEmailMutation();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setErrorMessage('Missing verification token.');
      return;
    }

    let cancelled = false;

    void (async () => {
      try {
        const response = await verifyEmail({ token }).unwrap();
        if (cancelled) return;
        dispatch(setCredentials(response));
        setStatus('success');
        message.success('Email verified. Welcome to NovaCart.');
        window.setTimeout(() => {
          navigate(ROUTES.home, { replace: true });
        }, 1200);
      } catch (error) {
        if (cancelled) return;
        setStatus('error');
        setErrorMessage(
          getApiErrorMessage(error, 'This verification link is invalid or expired.'),
        );
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [dispatch, navigate, token, verifyEmail]);

  return (
    <>
      <PageMeta
        title="Confirm email"
        description="Confirming your NovaCart email address."
      />

      <motion.div
        className={styles.page}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <div className={styles.header}>
          <Typography.Title level={2} className={styles.title}>
            {status === 'success' ? 'Email verified' : 'Confirming email'}
          </Typography.Title>
          <p className={styles.subtitle}>
            {status === 'loading' && 'Just a moment while we verify your account…'}
            {status === 'success' && 'You are signed in. Redirecting to the storefront.'}
            {status === 'error' && errorMessage}
          </p>
        </div>

        {status === 'error' ? (
          <div className={styles.actions}>
            <Button
              type="primary"
              size="large"
              block
              onClick={() => navigate(ROUTES.verifyEmail)}
            >
              Request a new link
            </Button>
            <p className={styles.footerText}>
              <Link to={ROUTES.login} className={styles.link}>
                Back to sign in
              </Link>
            </p>
          </div>
        ) : null}
      </motion.div>
    </>
  );
}
