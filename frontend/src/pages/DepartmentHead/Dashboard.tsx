import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import api from '@/lib/api';
import { Book, Users, FileText, Bell, Activity } from 'lucide-react';

const DepartmentHeadDashboard = () => {
  const { user } = useAuth();
  const [department, setDepartment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  useEffect(() => {
    const fetchDepartment = async () => {
      setLoading(true);
      try {
        if (user?.departmentId) {
          const res = await api.get(`/departments/${user.departmentId}`);
          setDepartment(res.data.data.department);
        }
      } catch (error) {
        setDepartment(null);
      } finally {
        setLoading(false);
      }
    };
    if (user?.departmentId) fetchDepartment();
  }, [user?.departmentId]);

  useEffect(() => {
    const fetchCourses = async () => {
      setLoadingCourses(true);
      try {
        if (user?.departmentId) {
          const res = await api.get(`/courses?department=${user.departmentId}`);
          setCourses(res.data.data.courses || []);
        }
      } catch (error) {
        setCourses([]);
      } finally {
        setLoadingCourses(false);
      }
    };
    if (user?.departmentId) fetchCourses();
  }, [user?.departmentId]);

  const navLinks = [
    { to: '/department-head/dashboard', icon: <Activity size={20} />, label: 'Dashboard' },
    { to: '/department-head/courses', icon: <Book size={20} />, label: 'Courses' },
    { to: '/department-head/instructors', icon: <Users size={20} />, label: 'Instructors' },
    { to: '/department-head/students', icon: <Users size={20} />, label: 'Students' },
    { to: '/department-head/announcements', icon: <Bell size={20} />, label: 'Announcements' },
  ];

  return (
    <DashboardLayout
      title={`Welcome, ${user?.firstName || ''} ${user?.lastName || ''}`}
      navLinks={navLinks}
      activeLink="/department-head/dashboard"
    >
      <div className="p-6">
        <h2 className="text-2xl font-bold mb-4">Department Dashboard</h2>
        {loading ? (
          <div>Loading department info...</div>
        ) : department ? (
          <div className="mb-6">
            <h3 className="text-xl font-semibold">{department.name}</h3>
            <p className="text-gray-600">Code: {department.code}</p>
            <p className="text-gray-600">Head: {user?.firstName} {user?.lastName}</p>
          </div>
        ) : (
          <div>No department info found.</div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-4">
            <h4 className="font-semibold mb-2">Courses</h4>
            {loadingCourses ? (
              <div>Loading courses...</div>
            ) : courses.length === 0 ? (
              <div>No courses found for this department.</div>
            ) : (
              <ul className="space-y-2">
                {courses.map((course) => (
                  <li key={course.id} className="border rounded p-2">
                    <div className="font-bold">{course.title}</div>
                    <div className="text-sm text-gray-600">Code: {course.code}</div>
                    <div className="text-sm text-gray-600">Semester: {course.semester} {course.academicYear}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <h4 className="font-semibold mb-2">Instructors</h4>
            <p>Instructors for this department will be listed here.</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <h4 className="font-semibold mb-2">Students</h4>
            <p>Students for this department will be listed here.</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <h4 className="font-semibold mb-2">Announcements</h4>
            <p>Department announcements will be listed here.</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DepartmentHeadDashboard; 