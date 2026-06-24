'use client';

import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { fetchDashboard } from '@/lib/slices/dashboardSlice';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Lock, Key, Shield, Image as ImageIcon } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { items, loading } = useAppSelector((state) => state.dashboard);

  // Mặc định chọn 7 ngày (1 tuần)
  const [timeRange, setTimeRange] = useState<number>(7);

  useEffect(() => {
    dispatch(fetchDashboard({ pageSize: timeRange }));
  }, [dispatch, timeRange]);

  const latestData = items.length > 0 ? items[0] : null;

  const stats = [
    { label: 'Users', value: latestData?.usersCount || 0, icon: Users, color: 'bg-blue-100 dark:bg-blue-900' },
    { label: 'Roles', value: latestData?.rolesCount || 0, icon: Lock, color: 'bg-purple-100 dark:bg-purple-900' },
    { label: 'Permissions', value: latestData?.permissionsCount || 0, icon: Key, color: 'bg-green-100 dark:bg-green-900' },
    { label: 'Groups', value: latestData?.permissionGroupsCount || 0, icon: Shield, color: 'bg-orange-100 dark:bg-orange-900' },
    { label: 'Medias', value: latestData?.mediasCount || 0, icon: ImageIcon, color: 'bg-pink-100 dark:bg-pink-900' },
  ];

  // Chuẩn bị dữ liệu cho Recharts:
  // 1. Đảo ngược mảng để thời gian hiển thị từ cũ nhất -> mới nhất theo trục X
  // 2. Format lại field thời gian cho ngắn gọn
  const chartData = [...items].reverse().map((item) => {
    const date = new Date(item.createdAt);
    return {
      ...item,
      // Format ngày/tháng (ví dụ: "10/06")
      displayDate: `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}`,
    };
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Welcome, {user?.username}!</h1>
        <p className="text-muted-foreground mt-2">Manage your RBAC system from here.</p>
      </div>

      {/* Cards - Total Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
                <div className={`p-2 rounded-lg ${stat.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loading ? '...' : stat.value}
                </div>
                <p className="text-xs text-muted-foreground">Total {stat.label.toLowerCase()}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Growth Chart Section */}
      <Card className="col-span-full">
        <CardHeader className="flex flex-row items-center justify-between pb-8">
          <div>
            <CardTitle>System Growth Overview</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Tracking total items over the selected period.
            </p>
          </div>
          {/* Time Selector Dropdown */}
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(Number(e.target.value))}
            className="flex h-10 w-[180px] items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            <option value={1}>Today</option>
            <option value={7}>Last 7 Days</option>
            <option value={30}>Last 30 Days</option>
            <option value={180}>Last 6 Months</option>
          </select>
        </CardHeader>
        <CardContent>
          {loading && items.length === 0 ? (
            <div className="h-[400px] flex items-center justify-center text-muted-foreground">
              Loading chart data...
            </div>
          ) : (
            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis 
                    dataKey="displayDate" 
                    tick={{ fontSize: 12 }} 
                    tickLine={false} 
                    axisLine={false} 
                    tickMargin={10} 
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} />
                  {/* 5 đường biểu đồ cho 5 thuộc tính */}
                  <Line type="monotone" name="Users" dataKey="usersCount" stroke="#3b82f6" strokeWidth={2} dot={false} activeDot={{ r: 6 }} />
                  <Line type="monotone" name="Roles" dataKey="rolesCount" stroke="#a855f7" strokeWidth={2} dot={false} activeDot={{ r: 6 }} />
                  <Line type="monotone" name="Permissions" dataKey="permissionsCount" stroke="#22c55e" strokeWidth={2} dot={false} activeDot={{ r: 6 }} />
                  <Line type="monotone" name="Groups" dataKey="permissionGroupsCount" stroke="#f97316" strokeWidth={2} dot={false} activeDot={{ r: 6 }} />
                  <Line type="monotone" name="Medias" dataKey="mediasCount" stroke="#ec4899" strokeWidth={2} dot={false} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}