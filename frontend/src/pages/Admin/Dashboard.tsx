import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import DashboardLayout from '../../components/DashboardLayout';
import DashboardCard from '../../components/DashboardCard';
import {
  Users, BookOpen, FileText, Bell, Activity, UserPlus, 
  UserMinus, UserX, Clock, Calendar, BarChart
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';

const AdminDashboard = () => {
  const { user } = useAuth();
  if (!user) return <div className="p-8 text-center">Loading user data...</div>;
  
  // State for dashboard stats
  const [stats, setStats] = useState<any>(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Admin Dashboard | TaTa LearnVerse';
    // Fetch dashboard stats
    const fetchStats = async () => {
      try {
        setLoadingStats(true);
        const res = await api.get('/analytics/system-stats');
        setStats(res.data.data);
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
    if (!stats?.users) return 0;
    const found = stats.users.find((u: any) => u.role === role);
    return found ? Number(found.count) : 0;
  };

  // Helper to get total users
  const getTotalUsers = () => {
    if (!stats?.users) return 0;
    return stats.users.reduce((sum: number, u: any) => sum + Number(u.count), 0);
  };

  // Helper to get total courses
  const getTotalCourses = () => {
    if (!stats?.courses) return 0;
    return stats.courses.reduce((sum: number, c: any) => sum + Number(c.count), 0);
  };

  // Helper to get active classes (example: use all courses for now)
  const getActiveClasses = () => getTotalCourses();

  // Use real recent users and assignment stats from API
  const recentUsers = stats?.recentUsers || [];
  const assignmentStats = stats?.assignments || { totalAssignments: 0, averageMarks: 0 };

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
    </DashboardLayout>
  );
};

export default AdminDashboard;
