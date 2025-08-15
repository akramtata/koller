import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { Book, FileText, CheckSquare, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';

const resourceTypes = [
  { value: 'document', label: 'Document (PDF, Word)' },
  { value: 'video', label: 'Video (MP4)' },
  { value: 'image', label: 'Image (JPG, PNG)' },
  { value: 'link', label: 'External Link' },
  { value: 'other', label: 'Other' },
];

const InstructorResources = () => {
  const [resources, setResources] = useState([]);
  const [courses, setCourses] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [form, setForm] = useState({
    courseId: '',
    title: '',
    description: '',
    type: 'document',
    file: null,
    externalUrl: '',
  });
  const { toast } = useToast();
  const { user } = useAuth();

  const navLinks = [
    { to: '/instructor/dashboard', icon: <Book size={20} />, label: 'Dashboard' },
    { to: '/instructor/courses', icon: <Book size={20} />, label: 'Courses' },
    { to: '/instructor/assignments', icon: <FileText size={20} />, label: 'Assignments' },
    { to: '/instructor/exams', icon: <CheckSquare size={20} />, label: 'Exams' },
    { to: '/instructor/quizzes', icon: <CheckSquare size={20} />, label: 'Quizzes' },
    { to: '/instructor/resources', icon: <Upload size={20} />, label: 'Resources' },
  ];

  useEffect(() => {
    document.title = 'Resources | JigJiga University';
    fetchResources();
    fetchCourses();
  }, [user?.id]);

  const fetchResources = async () => {
    try {
      // Fetch all resources for instructor's courses
      const res = await api.get('/resources');
      setResources(res.data.data.resources || []);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load resources. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const fetchCourses = async () => {
    try {
      // Fetch courses for this instructor
      const res = await api.get('/courses?instructorId=' + user?.id);
      setCourses(res.data.data.courses || []);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load courses.',
        variant: 'destructive',
      });
    }
  };

  const handleInputChange = (e) => {
    const { name, value, files } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setIsUploading(true);
    console.log('Uploading resource with courseId:', form.courseId);
    try {
      const formData = new FormData();
      formData.append('courseId', form.courseId);
      formData.append('title', form.title);
      formData.append('description', form.description);
      formData.append('type', form.type);
      if (form.type === 'link') {
        formData.append('externalUrl', form.externalUrl);
      } else if (form.file) {
        formData.append('file', form.file);
      }
      formData.append('isPublic', 'true');
      // Add tags if needed

      await api.post('/resources', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast({
        title: 'Success',
        description: 'Resource uploaded successfully.',
      });
      setForm({ courseId: '', title: '', description: '', type: 'document', file: null, externalUrl: '' });
      fetchResources();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to upload resource.',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this resource?')) {
      try {
        await api.delete(`/resources/${id}`);
        toast({ title: 'Deleted', description: 'Resource has been removed.' });
        fetchResources();
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to delete resource.', variant: 'destructive' });
      }
    }
  };

  return (
    <DashboardLayout 
      title="Resources"
      navLinks={navLinks}
      activeLink="/instructor/resources"
    >
      <div className="p-6">
        <form className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4 items-end" onSubmit={handleUpload}>
          <div>
            <label className="block mb-1 font-medium">Course</label>
            <select name="courseId" value={form.courseId} onChange={handleInputChange} required className="w-full border rounded p-2">
              <option value="">Select Course</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>{course.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block mb-1 font-medium">Title</label>
            <input name="title" value={form.title} onChange={handleInputChange} required className="w-full border rounded p-2" />
          </div>
          <div>
            <label className="block mb-1 font-medium">Description</label>
            <input name="description" value={form.description} onChange={handleInputChange} className="w-full border rounded p-2" />
          </div>
          <div>
            <label className="block mb-1 font-medium">Type</label>
            <select name="type" value={form.type} onChange={handleInputChange} className="w-full border rounded p-2">
              {resourceTypes.map((type) => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
          </div>
          {form.type === 'link' ? (
            <div>
              <label className="block mb-1 font-medium">External URL</label>
              <input name="externalUrl" value={form.externalUrl} onChange={handleInputChange} className="w-full border rounded p-2" />
            </div>
          ) : (
            <div>
              <label className="block mb-1 font-medium">File</label>
              <input name="file" type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.mp4,.zip" onChange={handleInputChange} className="w-full border rounded p-2" required />
            </div>
          )}
          <div>
            <Button type="submit" disabled={isUploading} className="bg-tata-orange hover:bg-tata-orange/90 w-full">
              {isUploading ? 'Uploading...' : 'Upload Resource'}
            </Button>
          </div>
        </form>
        {resources.length > 0 ? (
          <div className="grid gap-4">
            {resources.map((resource) => (
              <Card key={resource.id} className="p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">{resource.title}</h3>
                    <div className="text-sm text-gray-500 flex gap-3 mt-1">
                      <span>{resource.type}</span>
                      <span>{resource.fileName || resource.externalUrl}</span>
                      <span>{resource.createdAt ? new Date(resource.createdAt).toLocaleDateString() : ''}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {resource.fileUrl && (
                      <a href={`/${resource.fileUrl}`} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm">View</Button>
                      </a>
                    )}
                    <Button variant="destructive" size="sm" onClick={() => handleDelete(resource.id)}>
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) :
          <div className="text-center p-8 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <Upload className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-semibold">No resources yet</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Upload course materials, assignments, or other resources for your students.
            </p>
          </div>
        }
      </div>
    </DashboardLayout>
  );
};

export default InstructorResources;
