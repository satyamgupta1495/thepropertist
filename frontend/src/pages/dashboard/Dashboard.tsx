import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar, Doughnut, Pie } from 'react-chartjs-2';
import api from '../../lib/axios';
import type { Property } from '../../lib/types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend,
);

interface DashboardData {
  stats: {
    totalProperties: number;
    totalEnquiries: number;
    totalViews: number;
    avgSalePrice: number;
    avgRentPrice: number;
    conversionRate: number;
  };
  enquiriesTrend: { month: string; count: number }[];
  viewsTrend: { month: string; count: number }[];
  propertyTypes: { type: string; count: number }[];
  listingTypes: { type: string; count: number }[];
  priceByLocation: { location: string; avgPrice: number }[];
  bhkDistribution: { bhk: number; count: number }[];
  topProperties: { title: string; enquiries: number; views: number }[];
  enquiriesVsViews: { title: string; enquiries: number; views: number }[];
}

const COLORS = {
  primary: 'rgb(79, 70, 229)',
  primaryLight: 'rgba(79, 70, 229, 0.1)',
  secondary: 'rgb(16, 185, 129)',
  secondaryLight: 'rgba(16, 185, 129, 0.1)',
  doughnut: [
    'rgba(79, 70, 229, 0.85)',
    'rgba(16, 185, 129, 0.85)',
    'rgba(245, 158, 11, 0.85)',
    'rgba(244, 63, 94, 0.85)',
  ],
  doughnutBorder: [
    'rgb(79, 70, 229)',
    'rgb(16, 185, 129)',
    'rgb(245, 158, 11)',
    'rgb(244, 63, 94)',
  ],
};

function formatMonth(ym: string) {
  const [year, month] = ym.split('-');
  const date = new Date(Number(year), Number(month) - 1);
  return date.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
}

function formatPrice(value: number) {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(0)}K`;
  return `₹${value}`;
}

function StatCard({
  label,
  value,
  icon,
  color,
  subtitle,
}: {
  label: string;
  value: string | number;
  icon: string;
  color: string;
  subtitle?: string;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{label}</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{value}</p>
          {subtitle && (
            <p className="mt-0.5 text-xs text-gray-400">{subtitle}</p>
          )}
        </div>
        <span
          className={`flex items-center justify-center w-10 h-10 rounded-lg text-xl ${color}`}
        >
          {icon}
        </span>
      </div>
    </div>
  );
}

function ChartCard({
  title,
  children,
  className = '',
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-white rounded-xl shadow-sm border border-gray-100 p-5 ${className}`}
    >
      <h3 className="text-sm font-semibold text-gray-700 mb-4">{title}</h3>
      {children}
    </div>
  );
}

export default function Dashboard() {
  const queryClient = useQueryClient();

  const { data: analytics, isLoading: analyticsLoading } =
    useQuery<DashboardData>({
      queryKey: ['analytics'],
      queryFn: async () => {
        const res = await api.get('/analytics/dashboard');
        return res.data;
      },
    });

  const { data: properties, isLoading: propertiesLoading } = useQuery({
    queryKey: ['myProperties'],
    queryFn: async () => {
      const res = await api.get<Property[]>('/properties/mine');
      return res.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/properties/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myProperties'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      toast.success('Property deleted');
    },
    onError: () => toast.error('Failed to delete property'),
  });

  const isLoading = analyticsLoading || propertiesLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  const stats = analytics?.stats;

  // Chart data
  const trendLabels =
    analytics?.enquiriesTrend.map((e) => formatMonth(e.month)) ?? [];

  const enquiriesTrendData = {
    labels: trendLabels,
    datasets: [
      {
        label: 'Enquiries',
        data: analytics?.enquiriesTrend.map((e) => e.count) ?? [],
        borderColor: COLORS.primary,
        backgroundColor: COLORS.primaryLight,
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
      {
        label: 'Views',
        data: analytics?.viewsTrend.map((v) => v.count) ?? [],
        borderColor: COLORS.secondary,
        backgroundColor: COLORS.secondaryLight,
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const propertyTypeData = {
    labels: analytics?.propertyTypes.map((p) => p.type) ?? [],
    datasets: [
      {
        data: analytics?.propertyTypes.map((p) => p.count) ?? [],
        backgroundColor: COLORS.doughnut,
        borderColor: COLORS.doughnutBorder,
        borderWidth: 2,
        hoverOffset: 8,
      },
    ],
  };

  const listingTypeData = {
    labels: analytics?.listingTypes.map((l) => l.type) ?? [],
    datasets: [
      {
        data: analytics?.listingTypes.map((l) => l.count) ?? [],
        backgroundColor: [
          'rgba(16, 185, 129, 0.85)',
          'rgba(59, 130, 246, 0.85)',
        ],
        borderColor: ['rgb(16, 185, 129)', 'rgb(59, 130, 246)'],
        borderWidth: 2,
        hoverOffset: 8,
      },
    ],
  };

  const priceByLocationData = {
    labels: analytics?.priceByLocation.map((p) => p.location) ?? [],
    datasets: [
      {
        label: 'Avg Sale Price',
        data: analytics?.priceByLocation.map((p) => p.avgPrice) ?? [],
        backgroundColor: 'rgba(79, 70, 229, 0.7)',
        borderColor: COLORS.primary,
        borderWidth: 1,
        borderRadius: 6,
      },
    ],
  };

  const bhkData = {
    labels:
      analytics?.bhkDistribution.map((b) =>
        b.bhk === 0 ? 'Plot' : `${b.bhk} BHK`,
      ) ?? [],
    datasets: [
      {
        label: 'Properties',
        data: analytics?.bhkDistribution.map((b) => b.count) ?? [],
        backgroundColor: [
          'rgba(245, 158, 11, 0.7)',
          'rgba(79, 70, 229, 0.7)',
          'rgba(16, 185, 129, 0.7)',
          'rgba(244, 63, 94, 0.7)',
          'rgba(139, 92, 246, 0.7)',
        ],
        borderRadius: 6,
      },
    ],
  };

  const enquiriesVsViewsData = {
    labels: analytics?.enquiriesVsViews.map((p) => p.title) ?? [],
    datasets: [
      {
        label: 'Views',
        data: analytics?.enquiriesVsViews.map((p) => p.views) ?? [],
        backgroundColor: 'rgba(16, 185, 129, 0.7)',
        borderRadius: 4,
      },
      {
        label: 'Enquiries',
        data: analytics?.enquiriesVsViews.map((p) => p.enquiries) ?? [],
        backgroundColor: 'rgba(79, 70, 229, 0.7)',
        borderRadius: 4,
      },
    ],
  };

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400">Last 6 months</span>
          <Link
            to="/dashboard/properties/new"
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm"
          >
            + Add Property
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
          <StatCard
            label="Properties"
            value={stats.totalProperties}
            icon="🏠"
            color="bg-indigo-50"
          />
          <StatCard
            label="Total Views"
            value={stats.totalViews}
            icon="👁"
            color="bg-emerald-50"
          />
          <StatCard
            label="Enquiries"
            value={stats.totalEnquiries}
            icon="📩"
            color="bg-amber-50"
          />
          <StatCard
            label="Conversion"
            value={`${stats.conversionRate}%`}
            icon="📈"
            color="bg-rose-50"
            subtitle="Views → Enquiries"
          />
          <StatCard
            label="Avg Sale Price"
            value={formatPrice(stats.avgSalePrice)}
            icon="💰"
            color="bg-violet-50"
          />
          <StatCard
            label="Avg Rent"
            value={formatPrice(stats.avgRentPrice)}
            icon="🔑"
            color="bg-cyan-50"
            subtitle="/month"
          />
        </div>
      )}

      {/* Row 1: Trend + Property Types */}
      {analytics && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
            <ChartCard
              title="Views & Enquiries Trend"
              className="lg:col-span-2"
            >
              <div className="h-72">
                <Line
                  data={enquiriesTrendData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    interaction: { intersect: false, mode: 'index' },
                    plugins: {
                      legend: {
                        position: 'top',
                        labels: {
                          usePointStyle: true,
                          pointStyle: 'circle',
                        },
                      },
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        ticks: { stepSize: 1 },
                        grid: { color: 'rgba(0,0,0,0.04)' },
                      },
                      x: { grid: { display: false } },
                    },
                  }}
                />
              </div>
            </ChartCard>

            <ChartCard title="Property Types">
              <div className="h-72 flex items-center justify-center">
                <Doughnut
                  data={propertyTypeData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '60%',
                    plugins: {
                      legend: {
                        position: 'bottom',
                        labels: {
                          usePointStyle: true,
                          pointStyle: 'circle',
                          padding: 16,
                        },
                      },
                    },
                  }}
                />
              </div>
            </ChartCard>
          </div>

          {/* Row 2: Price by Location + Listing Type + BHK */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
            <ChartCard title="Avg Sale Price by Location">
              <div className="h-64">
                <Bar
                  data={priceByLocationData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    indexAxis: 'y',
                    plugins: {
                      legend: { display: false },
                      tooltip: {
                        callbacks: {
                          label: (ctx) => formatPrice(ctx.raw as number),
                        },
                      },
                    },
                    scales: {
                      x: {
                        ticks: {
                          callback: (val) => formatPrice(val as number),
                        },
                        grid: { color: 'rgba(0,0,0,0.04)' },
                      },
                      y: { grid: { display: false } },
                    },
                  }}
                />
              </div>
            </ChartCard>

            <ChartCard title="Sale vs Rent">
              <div className="h-64 flex items-center justify-center">
                <Pie
                  data={listingTypeData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'bottom',
                        labels: {
                          usePointStyle: true,
                          pointStyle: 'circle',
                          padding: 16,
                        },
                      },
                    },
                  }}
                />
              </div>
            </ChartCard>

            <ChartCard title="BHK Distribution">
              <div className="h-64">
                <Bar
                  data={bhkData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                      y: {
                        beginAtZero: true,
                        ticks: { stepSize: 1 },
                        grid: { color: 'rgba(0,0,0,0.04)' },
                      },
                      x: { grid: { display: false } },
                    },
                  }}
                />
              </div>
            </ChartCard>
          </div>

          {/* Row 3: Enquiries vs Views per property */}
          <div className="grid grid-cols-1 gap-4 mb-8">
            <ChartCard title="Views vs Enquiries per Property">
              <div className="h-80">
                <Bar
                  data={enquiriesVsViewsData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    indexAxis: 'y',
                    plugins: {
                      legend: {
                        position: 'top',
                        labels: {
                          usePointStyle: true,
                          pointStyle: 'circle',
                        },
                      },
                    },
                    scales: {
                      x: {
                        beginAtZero: true,
                        stacked: false,
                        grid: { color: 'rgba(0,0,0,0.04)' },
                      },
                      y: {
                        stacked: false,
                        grid: { display: false },
                      },
                    },
                  }}
                />
              </div>
            </ChartCard>
          </div>
        </>
      )}

      {/* Properties Table */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-gray-900">My Properties</h2>
      </div>

      {properties?.length === 0 && (
        <p className="text-gray-500 text-center py-12">
          No properties yet. Create your first listing!
        </p>
      )}

      {properties && properties.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-left">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Enquiries</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {properties.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {p.title}
                  </td>
                  <td className="px-4 py-3 text-gray-500">{p.location}</td>
                  <td className="px-4 py-3">
                    ₹{p.price.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        p.listingType === 'SALE'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {p.listingType}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {p._count?.enquiries ?? 0}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Link
                        to={`/dashboard/properties/${p.id}/edit`}
                        className="text-indigo-600 hover:underline"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => {
                          if (confirm('Delete this property?')) {
                            deleteMutation.mutate(p.id);
                          }
                        }}
                        className="text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
