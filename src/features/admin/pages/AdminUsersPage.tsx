import { useCallback, useMemo, useState } from 'react';
import { Avatar, Input, Select, Skeleton, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { TeamOutlined } from '@ant-design/icons';
import { motion } from 'framer-motion';
import dayjs from 'dayjs';
import {
  useGetUsersQuery,
  useUpdateUserMutation,
} from '@/features/catalog/api/catalogApi';
import { getApiErrorMessage } from '@/features/admin/utils/getApiErrorMessage';
import { useAppSelector } from '@/app/store';
import { notify } from '@/shared/components/feedback/notify';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { useDebounce } from '@/shared/hooks/useDebounce';
import type { User, UserRole } from '@/shared/types';
import { getInitials } from '@/shared/utils/format';
import styles from './adminPages.module.scss';

const ROLE_COLORS: Record<UserRole, string> = {
  admin: 'green',
  manager: 'blue',
  customer: 'default',
};

const ROLE_OPTIONS: Array<{ value: UserRole; label: string }> = [
  { value: 'customer', label: 'Customer' },
  { value: 'manager', label: 'Manager' },
  { value: 'admin', label: 'Admin' },
];

export default function AdminUsersPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);
  const currentUser = useAppSelector((state) => state.auth.user);
  const isAdmin = currentUser?.role === 'admin';

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetUsersQuery({ page, pageSize: 15 });

  const [updateUser] = useUpdateUserMutation();

  const filteredUsers = useMemo(() => {
    if (!data?.data) return [];
    if (!debouncedSearch.trim()) return data.data;

    const query = debouncedSearch.toLowerCase();
    return data.data.filter(
      (user) =>
        user.email.toLowerCase().includes(query) ||
        user.firstName.toLowerCase().includes(query) ||
        user.lastName.toLowerCase().includes(query),
    );
  }, [data?.data, debouncedSearch]);

  const handleRoleChange = useCallback(
    async (userId: string, role: UserRole) => {
      try {
        await updateUser({ id: userId, data: { role } }).unwrap();
        notify.success('User role updated');
      } catch (error) {
        notify.error(getApiErrorMessage(error));
      }
    },
    [updateUser],
  );

  const columns: ColumnsType<User> = useMemo(
    () => [
      {
        title: 'User',
        key: 'user',
        render: (_, record) => (
          <div className={styles.productCell}>
            <Avatar src={record.avatar} size="small">
              {getInitials(record.firstName, record.lastName)}
            </Avatar>
            <div>
              <div className={styles.productName}>
                {record.firstName} {record.lastName}
              </div>
              <div className={styles.lowStockMeta}>{record.email}</div>
            </div>
          </div>
        ),
      },
      {
        title: 'Phone',
        dataIndex: 'phone',
        key: 'phone',
        render: (value?: string) => value ?? '—',
      },
      {
        title: 'Role',
        dataIndex: 'role',
        key: 'role',
        render: (role: UserRole, record) =>
          isAdmin ? (
            <Select<UserRole>
              value={role}
              size="small"
              style={{ minWidth: 120 }}
              disabled={record.id === currentUser?.id}
              options={ROLE_OPTIONS}
              onChange={(nextRole) => void handleRoleChange(record.id, nextRole)}
            />
          ) : (
            <Tag color={ROLE_COLORS[role]}>{role}</Tag>
          ),
      },
      {
        title: 'Joined',
        dataIndex: 'createdAt',
        key: 'createdAt',
        render: (value: string) => dayjs(value).format('MMM D, YYYY'),
      },
    ],
    [currentUser?.id, handleRoleChange, isAdmin],
  );

  if (isError && !isLoading) {
    return (
      <>
        <PageMeta title="Users" description="Manage NovaCart customer accounts." />
        <ErrorState onRetry={() => void refetch()} />
      </>
    );
  }

  return (
    <>
      <PageMeta title="Users" description="Manage NovaCart customer accounts." />

      <motion.div
        className={styles.page}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <PageHeader
          eyebrow="Accounts"
          title="Users"
          description="View registered customers and assign admin or manager roles."
        />

        <section className={styles.section}>
          <div className={styles.toolbar}>
            <Input.Search
              allowClear
              placeholder="Search by name or email..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              style={{ maxWidth: 320 }}
            />
          </div>

          {isLoading ? (
            <Skeleton active paragraph={{ rows: 8 }} />
          ) : filteredUsers.length ? (
            <Table<User>
              columns={columns}
              dataSource={filteredUsers}
              rowKey="id"
              loading={isFetching}
              pagination={{
                current: page,
                pageSize: data?.pageSize ?? 15,
                total: debouncedSearch ? filteredUsers.length : data?.total,
                showSizeChanger: false,
                onChange: (nextPage) => setPage(nextPage),
              }}
            />
          ) : (
            <EmptyState
              icon={<TeamOutlined />}
              title="No users found"
              description="Try adjusting your search criteria."
            />
          )}
        </section>
      </motion.div>
    </>
  );
}
