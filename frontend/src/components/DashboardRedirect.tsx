import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const DashboardRedirect = () => {
  const { user, isAuthenticated } = useAuth();
  
  console.log('DashboardRedirect user:', user);
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  // Normalize backend roles to frontend routes
  const role = user?.role;
  switch (role) {
    case 'student':
      return <Navigate to="/student/dashboard" />;
    case 'instructor':
      return <Navigate to="/instructor/dashboard" />;
    case 'admin':
      return <Navigate to="/admin/dashboard" />;
    case 'exam_committee':
    case 'examCommittee':
      return <Navigate to="/committee/dashboard" />;
    case 'moderator':
    case 'discussionModerator':
      return <Navigate to="/moderator/dashboard" />;
    case 'department_head':
      // If you have a department head dashboard, add it here
      // return <Navigate to="/department/dashboard" />;
      return <Navigate to="/dashboard" />; // fallback
    default:
      return <Navigate to="/login" />;
  }
};

export default DashboardRedirect;
