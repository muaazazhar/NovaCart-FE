import { Skeleton, Progress, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  DollarOutlined,
  PercentageOutlined,
  ShoppingCartOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import dayjs from 'dayjs';
import { useGetAnalyticsQuery } from '@/features/catalog/api/catalogApi';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { StatCard } from '@/shared/components/ui/StatCard';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import {
  formatCurrency,
  formatNumber,
  formatPercent,
} from '@/shared/utils/format';
import styles from './adminPages.module.scss';

export default function AnalyticsPage() {
  const { data, isLoading, isError, refetch } = useGetAnalyticsQuery();

  const maxRevenue = data
    ? Math.max(...data.salesByDay.map((entry) => entry.revenue), 1)
    : 1;

  const topProductColumns: ColumnsType<{
    id: string;
    name: string;
    revenue: number;
    units: number;
  }> = [
    {
      title: 'Product',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Units sold',
      dataIndex: 'units',
      key: 'units',
      render: (value: number) => formatNumber(value),
    },
    {
      title: 'Revenue',
      dataIndex: 'revenue',
      key: 'revenue',
      render: (value: number) => formatCurrency(value),
    },
  ];

  if (isError && !isLoading) {
    return (
      <>
        <PageMeta
          title="Analytics"
          description="Sales and traffic analytics for NovaCart."
        />
        <ErrorState onRetry={() => void refetch()} />
      </>
    );
  }

  return (
    <>
      <PageMeta
        title="Analytics"
        description="Sales and traffic analytics for NovaCart."
      />

      <motion.div
        className={styles.page}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <PageHeader
          eyebrow="Insights"
          title="Analytics"
          description="Track revenue trends, top performers, and traffic sources across your store."
        />

        {isLoading ? (
          <div className="stats-grid">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton.Input
                key={index}
                active
                block
                style={{ height: 120, borderRadius: 18 }}
              />
            ))}
          </div>
        ) : data ? (
          <div className="stats-grid">
            <StatCard
              label="Revenue"
              value={formatCurrency(data.revenue)}
              change={data.revenueChange}
              icon={<DollarOutlined />}
            />
            <StatCard
              label="Orders"
              value={formatNumber(data.orders)}
              change={data.ordersChange}
              icon={<ShoppingCartOutlined />}
            />
            <StatCard
              label="Customers"
              value={formatNumber(data.customers)}
              change={data.customersChange}
              icon={<TeamOutlined />}
            />
            <StatCard
              label="Conversion rate"
              value={formatPercent(data.conversionRate)}
              change={data.conversionChange}
              icon={<PercentageOutlined />}
            />
          </div>
        ) : null}

        {data && !isLoading ? (
          <p className={styles.kpiExtra}>
            Average order value: {formatCurrency(data.averageOrderValue)}
          </p>
        ) : null}

        <div className={styles.twoCol}>
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <div>
                <h2 className={styles.sectionTitle}>Sales by day</h2>
                <p className={styles.sectionSubtitle}>Last 7 days revenue</p>
              </div>
            </div>

            {isLoading ? (
              <Skeleton active paragraph={{ rows: 6 }} />
            ) : data ? (
              <div className={styles.chartWrap}>
                <div className={styles.chartBars}>
                  {data.salesByDay.map((entry) => {
                    const heightPct = (entry.revenue / maxRevenue) * 100;
                    return (
                      <div key={entry.date} className={styles.chartBarCol}>
                        <span className={styles.chartBarValue}>
                          {formatCurrency(entry.revenue)}
                        </span>
                        <div className={styles.chartBarTrack}>
                          <div
                            className={styles.chartBar}
                            style={{ height: `${heightPct}%` }}
                            title={`${entry.orders} orders`}
                          />
                        </div>
                        <span className={styles.chartBarLabel}>
                          {dayjs(entry.date).format('ddd')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <div>
                <h2 className={styles.sectionTitle}>Orders by status</h2>
                <p className={styles.sectionSubtitle}>Share of orders in each fulfillment stage</p>
              </div>
            </div>

            {isLoading ? (
              <Skeleton active paragraph={{ rows: 5 }} />
            ) : data ? (
              <div className={styles.trafficList}>
                {data.trafficSources.map((source) => (
                  <div key={source.source} className={styles.trafficRow}>
                    <div className={styles.trafficMeta}>
                      <span className={styles.trafficSource}>{source.source}</span>
                      <span className={styles.trafficSessions}>
                        {formatNumber(source.sessions)} orders · {source.share}%
                      </span>
                    </div>
                    <Progress
                      percent={source.share}
                      showInfo={false}
                      strokeColor="#0F766E"
                      trailColor="var(--nc-border)"
                      size="small"
                    />
                  </div>
                ))}
              </div>
            ) : null}
          </section>
        </div>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Top products</h2>
              <p className={styles.sectionSubtitle}>Best sellers by revenue</p>
            </div>
          </div>

          {isLoading ? (
            <Skeleton active paragraph={{ rows: 5 }} />
          ) : data ? (
            <Table
              columns={topProductColumns}
              dataSource={data.topProducts}
              rowKey="id"
              pagination={false}
              size="middle"
            />
          ) : null}
        </section>
      </motion.div>
    </>
  );
}
