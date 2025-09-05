import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { Book, FileText, CheckSquare, Calendar, Clock, Users, TrendingUp, Bell, Plus, Eye, Download, Award, Target, BarChart3, PieChart, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
const StudentDashboard = () => {
  const navLinks = [
    { to: '/student/dashboard', icon: <Book size={20} />, label: 'Dashboard' },
    { to: '/student/courses', icon: <Book size={20} />, label: 'My Courses' },
    { to: '/student/assignments', icon: <FileText size={20} />, label: 'Assignments' },
    { to: '/student/exams', icon: <CheckSquare size={20} />, label: 'Exams' },
    { to: '/student/resources', icon: <Download size={20} />, label: 'Resources' },
  ];
  

  const { toast } = useToast();
  const { user } = useAuth();
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [upcomingAssignments, setUpcomingAssignments] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalAssignments: 0,
    completedAssignments: 0,
    averageGrade: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Fetch enrolled courses
      const coursesResponse = await api.get(`/enrollments/user/${user?.id}`);
      const courses = coursesResponse.data.data.enrollments.map(enrollment => enrollment.courseId);
      setEnrolledCourses(courses);
      
      // Fetch upcoming assignments
      const assignmentsResponse = await api.get('/assignments', { 
        params: { 
          courseIds: courses.map(c => c._id).join(','),
          upcoming: true 
        } 
      });
      setUpcomingAssignments(assignmentsResponse.data.data.assignments || []);
    
      // Fetch recent activities
      const activitiesResponse = await api.get('/activities', { 
        params: { userId: user?.id, limit: 10 } 
      });
      setRecentActivities(activitiesResponse.data.data.activities || []);
      
      // Calculate stats
      const completedAssignments = assignmentsResponse.data.data.assignments?.filter(a => 
        a.submissionStatus === 'submitted' || a.submissionStatus === 'graded'
      ).length || 0;
      
      setStats({
        totalCourses: courses.length,
        totalAssignments: assignmentsResponse.data.data.assignments?.length || 0,
        completedAssignments,
        averageGrade: 85 // Placeholder - would need to calculate from actual grades
      });
      
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load dashboard data',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getDaysUntilDue = (dueDate: string | Date) => {
    const now = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getPriorityColor = (dueDate) => {
    const days = getDaysUntilDue(dueDate);
    if (days < 0) return 'text-red-600';
    if (days <= 3) return 'text-orange-600';
    if (days <= 7) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getPriorityText = (dueDate) => {
    const days = getDaysUntilDue(dueDate);
    if (days < 0) return 'Overdue';
    if (days === 0) return 'Due Today';
    if (days === 1) return 'Due Tomorrow';
    if (days <= 7) return `Due in ${days} days`;
    return `Due in ${days} days`;
  };

  if (isLoading) {
    return (
      <DashboardLayout 
        title="Student Dashboard"
        navLinks={navLinks}
        activeLink="/student/dashboard"
      >
        <div className="p-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 bg-gray-200 rounded"></div>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2].map((i) => (
                <div key={i} className="h-64 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout 
      title="Student Dashboard"
      navLinks={navLinks}
      activeLink="/student/dashboard"
    >
      <div className="p-6">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.firstName}!
          </h1>
          <p className="text-gray-600">
            Here's what's happening with your courses today.
          </p>
        </div>

        {/* Enhanced Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="group relative bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border border-blue-200/50 dark:border-blue-700/50">
            <div className="absolute top-4 right-4 w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl opacity-10 group-hover:opacity-20 transition-opacity duration-300"></div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="p-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg">
                  <Book className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Enrolled Courses</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalCourses}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center text-green-600 text-sm font-medium">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  +2
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">This month</p>
              </div>
            </div>
          </div>

          <div className="group relative bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border border-green-200/50 dark:border-green-700/50">
            <div className="absolute top-4 right-4 w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-xl opacity-10 group-hover:opacity-20 transition-opacity duration-300"></div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="p-3 bg-gradient-to-r from-green-500 to-green-600 rounded-xl shadow-lg">
                  <FileText className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Total Assignments</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalAssignments}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center text-blue-600 text-sm font-medium">
                  <Target className="h-4 w-4 mr-1" />
                  {stats.totalAssignments}
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Active</p>
              </div>
            </div>
          </div>

          <div className="group relative bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border border-purple-200/50 dark:border-purple-700/50">
            <div className="absolute top-4 right-4 w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl opacity-10 group-hover:opacity-20 transition-opacity duration-300"></div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="p-3 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl shadow-lg">
                  <CheckSquare className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Completed</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.completedAssignments}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center text-purple-600 text-sm font-medium">
                  <Award className="h-4 w-4 mr-1" />
                  {Math.round((stats.completedAssignments / stats.totalAssignments) * 100) || 0}%
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Completion rate</p>
              </div>
            </div>
          </div>

          <div className="group relative bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-900/20 dark:to-yellow-800/20 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border border-yellow-200/50 dark:border-yellow-700/50">
            <div className="absolute top-4 right-4 w-12 h-12 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-xl opacity-10 group-hover:opacity-20 transition-opacity duration-300"></div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="p-3 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-xl shadow-lg">
                  <TrendingUp className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Average Grade</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.averageGrade}%</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center text-yellow-600 text-sm font-medium">
                  <BarChart3 className="h-4 w-4 mr-1" />
                  A-
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Grade level</p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Progress Chart */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
            <div className="p-6 border-b border-gray-200/50 dark:border-gray-700/50">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-blue-600" />
                  Progress Overview
                </h3>
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  This Month
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Course Completion</span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">75%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-1000 ease-out" style={{width: '75%'}}></div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Assignment Submission</span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">90%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full transition-all duration-1000 ease-out" style={{width: '90%'}}></div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Quiz Performance</span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">85%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div className="bg-gradient-to-r from-purple-500 to-purple-600 h-3 rounded-full transition-all duration-1000 ease-out" style={{width: '85%'}}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Grade Distribution */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
            <div className="p-6 border-b border-gray-200/50 dark:border-gray-700/50">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <PieChart className="h-5 w-5 text-green-600" />
                  Grade Distribution
                </h3>
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  All Time
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 bg-gradient-to-r from-green-500 to-green-600 rounded"></div>
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-300">A Grades</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">45%</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 bg-gradient-to-r from-blue-500 to-blue-600 rounded"></div>
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-300">B Grades</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">35%</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded"></div>
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-300">C Grades</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">15%</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 bg-gradient-to-r from-red-500 to-red-600 rounded"></div>
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-300">D Grades</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">5%</span>
                </div>
              </div>
              
              <div className="mt-6 pt-4 border-t border-gray-200/50 dark:border-gray-700/50">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Overall GPA</span>
                  <span className="text-2xl font-bold text-gray-900 dark:text-white">3.7</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Enrolled Courses */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
              <div className="p-6 border-b border-gray-200/50 dark:border-gray-700/50">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <Book className="h-5 w-5 text-blue-600" />
                    My Courses
                  </h2>
                  <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                    <Activity className="h-4 w-4" />
                    {enrolledCourses.length} Active
                  </div>
                </div>
              </div>
              <div className="p-6">
                {enrolledCourses.length > 0 ? (
                  <div className="space-y-4">
                    {enrolledCourses.map((course) => (
                      <div key={course._id} className="group relative bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 p-6 rounded-2xl border border-gray-200/50 dark:border-gray-600/50 hover:shadow-lg transition-all duration-300 transform hover:scale-[1.02]">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div className="p-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg mr-4 group-hover:shadow-xl transition-shadow duration-300">
                              <Book className="h-6 w-6 text-white" />
                            </div>
                            <div>
                              <h3 className="font-bold text-gray-900 dark:text-white text-lg">{course.title}</h3>
                              <p className="text-sm text-gray-600 dark:text-gray-300 font-medium">{course.code}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {course.instructorId?.firstName} {course.instructorId?.lastName}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <div className="text-sm font-bold text-gray-900 dark:text-white">75%</div>
                              <div className="text-xs text-gray-500 dark:text-gray-400">Progress</div>
                            </div>
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border-gray-300 dark:border-gray-600 shadow-md hover:shadow-lg transition-all duration-300"
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              View
                            </Button>
                          </div>
                        </div>
                        <div className="mt-4">
                          <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                            <div className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-1000 ease-out" style={{width: '75%'}}></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Book className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No courses yet</h3>
                    <p className="text-gray-500 mb-4">You haven't enrolled in any courses yet.</p>
                    <Button className="bg-blue-600 hover:bg-blue-700">
                      <Plus className="h-4 w-4 mr-2" />
                      Browse Courses
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Upcoming Assignments */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
              <div className="p-6 border-b border-gray-200/50 dark:border-gray-700/50">
                <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Clock className="h-5 w-5 text-orange-600" />
                  Upcoming Assignments
                </h3>
              </div>
              <div className="p-4">
                {upcomingAssignments.length > 0 ? (
                  <div className="space-y-4">
                    {upcomingAssignments.slice(0, 5).map((assignment) => (
                      <div key={assignment._id} className="group relative bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 p-4 rounded-xl border border-gray-200/50 dark:border-gray-600/50 hover:shadow-md transition-all duration-300">
                        <div className="flex justify-between items-start mb-3">
                          <h4 className="font-bold text-sm text-gray-900 dark:text-white">{assignment.title}</h4>
                          <span className={`text-xs font-bold px-2 py-1 rounded-full ${getPriorityColor(assignment.dueDate)} bg-opacity-20`}>
                            {getPriorityText(assignment.dueDate)}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 dark:text-gray-300 mb-3 font-medium">{assignment.courseId?.title}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(assignment.dueDate).toLocaleDateString()}
                          </span>
                          <span className="text-xs font-bold text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded-full">
                            {assignment.maxPoints} pts
                          </span>
                        </div>
                      </div>
                    ))}
                    {upcomingAssignments.length > 5 && (
                      <Button variant="outline" size="sm" className="w-full">
                        View All ({upcomingAssignments.length})
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <CheckSquare className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">No upcoming assignments</p>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
              <div className="p-6 border-b border-gray-200/50 dark:border-gray-700/50">
                <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Target className="h-5 w-5 text-purple-600" />
                  Quick Actions
                </h3>
              </div>
              <div className="p-6 space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full justify-start bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 hover:from-blue-100 hover:to-blue-200 dark:hover:from-blue-800/30 dark:hover:to-blue-700/30 border-blue-200 dark:border-blue-700 transition-all duration-300 transform hover:scale-105"
                >
                  <FileText className="h-4 w-4 mr-2 text-blue-600" />
                  Submit Assignment
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 hover:from-green-100 hover:to-green-200 dark:hover:from-green-800/30 dark:hover:to-green-700/30 border-green-200 dark:border-green-700 transition-all duration-300 transform hover:scale-105"
                >
                  <Download className="h-4 w-4 mr-2 text-green-600" />
                  Download Resources
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 hover:from-purple-100 hover:to-purple-200 dark:hover:from-purple-800/30 dark:hover:to-purple-700/30 border-purple-200 dark:border-purple-700 transition-all duration-300 transform hover:scale-105"
                >
                  <Calendar className="h-4 w-4 mr-2 text-purple-600" />
                  View Schedule
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 hover:from-orange-100 hover:to-orange-200 dark:hover:from-orange-800/30 dark:hover:to-orange-700/30 border-orange-200 dark:border-orange-700 transition-all duration-300 transform hover:scale-105"
                >
                  <Bell className="h-4 w-4 mr-2 text-orange-600" />
                  Notifications
                </Button>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
              <div className="p-6 border-b border-gray-200/50 dark:border-gray-700/50">
                <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Activity className="h-5 w-5 text-green-600" />
                  Recent Activity
                </h3>
              </div>
              <div className="p-6">
                {recentActivities.length > 0 ? (
                  <div className="space-y-4">
                    {recentActivities.slice(0, 5).map((activity, index) => (
                      <div key={index} className="flex items-start space-x-4 group">
                        <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full mt-2 group-hover:scale-125 transition-transform duration-300"></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{activity.description}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {new Date(activity.timestamp).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Activity className="h-8 w-8 text-gray-400" />
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">No recent activity</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Your activity will appear here</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentDashboard;
