import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import DashboardLayout from '../../components/DashboardLayout';
import DashboardCard from '../../components/DashboardCard';
import {
  Users, BookOpen, FileText, Bell, Activity, UserPlus, 
  UserMinus, UserX, Clock, Calendar, BarChart
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { PieChart, Pie, Cell, BarChart as RBarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import api from '@/lib/api';

const AdminDashboard = () => {
  const { user } = useAuth();
  if (!user) return <div className="p-8 text-center">Loading user data...</div>;
  
  // State for dashboard stats
  const [systemStats, setSystemStats] = useState<any>(null);
  const [userStats, setUserStats] = useState<any>(null);
  const [courseStatsApi, setCourseStatsApi] = useState<any>(null);
  const [assignmentStatsApi, setAssignmentStatsApi] = useState<any>(null);
  const [examStatsApi, setExamStatsApi] = useState<any>(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  useEffect(() => {
    document.title = 'Admin Dashboard | TaTa LearnVerse';
    // Fetch dashboard stats
    const fetchStats = async () => {
      try {
        setLoadingStats(true);
        const [systemRes, usersRes, coursesRes, assignmentsRes, examsRes, usersListRes] = await Promise.all([
          api.get('/analytics/system'),
          api.get('/analytics/users'),
          api.get('/analytics/courses'),
          api.get('/analytics/assignments'),
          api.get('/analytics/exams'),
          api.get('/users'),
        ]);
        setSystemStats(systemRes.data.data);
        setUserStats(usersRes.data.data);
        setCourseStatsApi(coursesRes.data.data);
        setAssignmentStatsApi(assignmentsRes.data.data);
        setExamStatsApi(examsRes.data.data);
        setAllUsers(Array.isArray(usersListRes.data.data) ? usersListRes.data.data : []);
      } catch (err: any) {
        setError('Failed to load dashboard stats');
      } finally {
        setLoadingStats(false);
      }
    };
    fetchStats();
  }, []);

  // Helper to get user count by role
  const getUserCount = (role: string) => {
    const dist = userStats?.roleDistribution || [];
    const found = dist.find((u: any) => (u._id || u.role) === role);
    return found ? Number(found.count) : 0;
  };

  // Helper to get total users
  const getTotalUsers = () => {
    if (!userStats?.roleDistribution) return systemStats?.totalUsers || 0;
    return userStats.roleDistribution.reduce((sum: number, u: any) => sum + Number(u.count), 0);
  };

  // Helper to get total courses
  const getTotalCourses = () => {
    return Number(systemStats?.totalCourses || 0);
  };

  // Helper to get active classes (example: use all courses for now)
  const getActiveClasses = () => getTotalCourses();

  // Recent users from API with client-side date range filter
  const cutoffDate = (() => {
    const now = new Date();
    if (dateRange === 'all') return null;
    const d = new Date(now);
    if (dateRange === '7d') d.setDate(now.getDate() - 7);
    if (dateRange === '30d') d.setDate(now.getDate() - 30);
    if (dateRange === '90d') d.setDate(now.getDate() - 90);
    return d;
  })();

  const recentUsers = allUsers
    .filter(u => !cutoffDate || (u.createdAt && new Date(u.createdAt) >= cutoffDate))
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
    .slice(0, 6);
  const assignmentStats = {
    totalAssignments: Array.isArray(assignmentStatsApi?.assignmentStats)
      ? assignmentStatsApi.assignmentStats.reduce((sum: number, a: any) => sum + Number(a.count), 0)
      : 0,
    averageMarks: Number(assignmentStatsApi?.gradeStats?.averageGrade || 0),
  };

  // Datasets for charts
  const userDistributionData = (userStats?.roleDistribution || []).map((u: any) => ({
    role: u._id,
    count: Number(u.count || 0),
  }));

  const courseBySemesterData = (courseStatsApi?.semesterDistribution || []).map((c: any) => ({
    semester: c._id ?? 'Unknown',
    count: Number(c.count || 0),
  }));

  const assignmentSubmissionData = (assignmentStatsApi?.submissionStats || []).map((s: any) => ({
    status: s._id ?? 'unknown',
    count: Number(s.count || 0),
  }));

  const examSubmissionData = (examStatsApi?.submissionStats || []).map((s: any) => ({
    status: s._id ?? 'unknown',
    count: Number(s.count || 0),
  }));

  const roleColors: Record<string, string> = {
    student: '#f97316', // orange-500
    instructor: '#2563eb', // blue-600
    admin: '#16a34a', // green-600
    moderator: '#d97706', // amber-600
    committee: '#7c3aed', // violet-600
  };

  if (loadingStats) return <div className="p-8 text-center">Loading dashboard stats...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  const navLinks = [
    { to: '/admin/dashboard', icon: <Activity size={20} />, label: 'Dashboard' },
    { to: '/admin/users', icon: <Users size={20} />, label: 'Users' },
    { to: '/admin/courses', icon: <BookOpen size={20} />, label: 'Courses' },
    { to: '/admin/notices', icon: <Bell size={20} />, label: 'Notices' },
    { to: '/admin/activity', icon: <Activity size={20} />, label: 'Activity Log' },
  ];
  
  const userCounts = {
    total: 543,
    students: 450,
    instructors: 45,
    admin: 5,
    committee: 15,
    moderators: 8,
    newThisMonth: 38,
  };
  
  const courseStats = {
    totalCourses: 72,
    activeClasses: 45,
    upcomingClasses: 12,
    completedClasses: 15,
    enrollmentRequests: 56,
  };

  return (
    <DashboardLayout 
      title={`Admin Dashboard`}
      navLinks={navLinks}
      activeLink="/admin/dashboard"
    >
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <div className="flex justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Users</p>
              <h3 className="text-3xl font-bold mt-2">{getTotalUsers()}</h3>
            </div>
            <div className="bg-tata-light-orange p-3 rounded-full text-tata-orange">
              <Users size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <UserPlus size={14} className="text-green-500 mr-1" />
            <span className="text-green-500 font-medium">{userCounts.newThisMonth} new</span>
            <span className="text-gray-500 ml-1">this month</span>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <div className="flex justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Courses</p>
              <h3 className="text-3xl font-bold mt-2">{getTotalCourses()}</h3>
            </div>
            <div className="bg-tata-light-purple p-3 rounded-full text-tata-purple">
              <BookOpen size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-gray-500">
              <span className="font-medium text-tata-orange">{getActiveClasses()}</span> active classes
            </span>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <div className="flex justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Instructors</p>
              <h3 className="text-3xl font-bold mt-2">{getUserCount('instructor')}</h3>
            </div>
            <div className="bg-blue-100 p-3 rounded-full text-blue-600">
              <Users size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-gray-500">
              <span className="font-medium text-blue-600">{courseStats.upcomingClasses}</span> upcoming classes
            </span>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <div className="flex justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Enrollment Requests</p>
              <h3 className="text-3xl font-bold mt-2">{courseStats.enrollmentRequests}</h3>
            </div>
            <div className="bg-amber-100 p-3 rounded-full text-amber-600">
              <FileText size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <Clock size={14} className="text-amber-600 mr-1" />
            <span className="text-amber-600">Requires attention</span>
          </div>
        </div>
      </div>
      
      {/* Filters */}
      <div className="mb-4 flex items-center gap-3">
        <span className="text-sm text-gray-600">Date range:</span>
        <div className="flex gap-2">
          {(['7d','30d','90d','all'] as const).map(r => (
            <button
              key={r}
              onClick={() => setDateRange(r)}
              className={`px-3 py-1 rounded-md text-sm border ${dateRange === r ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200'}`}
            >
              {r.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* User Distribution */}
      <DashboardCard title="User Distribution" className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mt-4">
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="text-2xl font-bold text-tata-orange">{userCounts.students}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Students</div>
          </div>
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{getUserCount('instructor')}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Instructors</div>
          </div>
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{getUserCount('admin')}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Admins</div>
          </div>
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{userCounts.committee}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Committee</div>
          </div>
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="text-2xl font-bold text-amber-600">{userCounts.moderators}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Moderators</div>
          </div>
        </div>
      </DashboardCard>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recent Users */}
        <DashboardCard title="Recently Joined Users">
          <div className="mt-4 space-y-4">
            {recentUsers.length === 0 && <div className="text-gray-500">No recent users.</div>}
            {recentUsers.map(user => (
              <div key={user.id} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-600 dark:text-gray-300">
                    {user.firstName.charAt(0).toUpperCase()}
                  </div>
                  <div className="ml-3">
                    <p className="font-medium">{user.firstName} {user.lastName}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="capitalize inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-tata-light-orange text-tata-orange">
                    {user.role}
                  </span>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{new Date(user.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
            <Button variant="outline" className="w-full mt-2">View All Users</Button>
          </div>
        </DashboardCard>
        {/* Assignment Stats */}
        <DashboardCard title="Assignment Stats">
          <div className="mt-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Total Assignments</span>
              <span className="font-bold">{assignmentStats.totalAssignments}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Average Marks</span>
              <span className="font-bold">{Number(assignmentStats.averageMarks).toFixed(2)}</span>
            </div>
          </div>
        </DashboardCard>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        {/* User Distribution Pie */}
        <DashboardCard title="User Distribution (Roles)">
          <div className="mt-4">
            {userDistributionData.length === 0 ? (
              <div className="text-gray-500">No data.</div>
            ) : (
              <ChartContainer
                config={{}}
                className="w-full h-64"
              >
                <PieChart>
                  <Pie
                    data={userDistributionData}
                    dataKey="count"
                    nameKey="role"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label
                  >
                    {userDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={roleColors[entry.role] || '#94a3b8'} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                </PieChart>
              </ChartContainer>
            )}
          </div>
        </DashboardCard>

        {/* Courses by Semester Bar */}
        <DashboardCard title="Courses by Semester">
          <div className="mt-4">
            {courseBySemesterData.length === 0 ? (
              <div className="text-gray-500">No data.</div>
            ) : (
              <ChartContainer config={{}} className="w-full h-64">
                <RBarChart data={courseBySemesterData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="semester" />
                  <YAxis allowDecimals={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="#6366f1" />
                </RBarChart>
              </ChartContainer>
            )}
          </div>
        </DashboardCard>

        {/* Assignment Submissions Bar */}
        <DashboardCard title="Assignment Submissions">
          <div className="mt-4">
            {assignmentSubmissionData.length === 0 ? (
              <div className="text-gray-500">No data.</div>
            ) : (
              <ChartContainer config={{}} className="w-full h-64">
                <RBarChart data={assignmentSubmissionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="status" />
                  <YAxis allowDecimals={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="#10b981" />
                </RBarChart>
              </ChartContainer>
            )}
          </div>
        </DashboardCard>
      </div>

      {/* Exams Submissions */}
      <div className="grid grid-cols-1 gap-6 mt-6">
        <DashboardCard title="Exam Submissions">
          <div className="mt-4">
            {examSubmissionData.length === 0 ? (
              <div className="text-gray-500">No data.</div>
            ) : (
              <ChartContainer config={{}} className="w-full h-64">
                <RBarChart data={examSubmissionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="status" />
                  <YAxis allowDecimals={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="#f59e0b" />
                </RBarChart>
              </ChartContainer>
            )}
          </div>
        </DashboardCard>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
