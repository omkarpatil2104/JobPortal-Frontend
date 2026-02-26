import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Briefcase, FileText, LogOut } from 'lucide-react';
import { adminLogout } from '../../store/adminSlice';
import { useDispatch } from 'react-redux';

const Dashboard = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const stats = [
        { 
            label: 'Total Users', 
            value: '1,234', 
            icon: Users,
            color: 'bg-blue-100',
            textColor: 'text-blue-600'
        },
        { 
            label: 'Active Jobs', 
            value: '56', 
            icon: Briefcase,
            color: 'bg-green-100',
            textColor: 'text-green-600'
        },
        { 
            label: 'Applications', 
            value: '892', 
            icon: FileText,
            color: 'bg-purple-100',
            textColor: 'text-purple-600'
        }
    ];

    const handleLogout = () => {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
        dispatch(adminLogout());
        navigate('/admin/login');
    };

    return (
        <div className="p-4 md:p-6 min-h-screen bg-gray-50">
            {/* Header with Logout - centered text */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 md:mb-8">
                <div className="mb-4 md:mb-0 text-center md:text-left">
                    <h1 className="text-xl md:text-2xl font-bold text-gray-800">Job Portal Admin</h1>
                    <p className="text-sm md:text-base text-gray-600">Manage your job portal efficiently</p>
                </div>
                <button 
                    onClick={handleLogout}
                    className="flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors w-full md:w-auto"
                >
                    <LogOut className="w-4 h-4 md:w-5 md:h-5" />
                    <span>Logout</span>
                </button>
            </div>

            {/* Stats Cards - responsive grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 mb-6 md:mb-8">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <div 
                            key={index} 
                            className="bg-white rounded-lg shadow p-4 md:p-6 border border-gray-200"
                        >
                            <div className="flex items-center gap-3 md:gap-4">
                                <div className={`w-10 h-10 md:w-12 md:h-12 ${stat.color} rounded-full flex items-center justify-center`}>
                                    <Icon className={`w-4 h-4 md:w-6 md:h-6 ${stat.textColor}`} />
                                </div>
                                <div>
                                    <h3 className="text-xl md:text-2xl font-bold text-gray-800">{stat.value}</h3>
                                    <p className="text-xs md:text-sm text-gray-600">{stat.label}</p>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Recent Jobs */}
            <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
                <div className="p-3 md:p-4 border-b border-gray-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <h3 className="text-base md:text-lg font-semibold text-gray-800">Recent Job Postings</h3>
                    <button className="text-sm text-blue-600 hover:text-blue-800 self-start sm:self-auto">View All</button>
                </div>
                
                <div className="divide-y divide-gray-200">
                    {[
                        { title: 'Frontend Developer', company: 'Tech Corp', date: 'Today', applicants: 24 },
                        { title: 'UX Designer', company: 'Design Hub', date: 'Yesterday', applicants: 18 },
                        { title: 'Backend Engineer', company: 'Data Systems', date: '2 days ago', applicants: 32 },
                        { title: 'Product Manager', company: 'Innovate Inc', date: '3 days ago', applicants: 12 }
                    ].map((job, index) => (
                        <div key={index} className="p-3 md:p-4 hover:bg-gray-50 transition-colors">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-0">
                                <div>
                                    <h4 className="font-medium text-gray-900 text-sm md:text-base">{job.title}</h4>
                                    <p className="text-xs md:text-sm text-gray-600">{job.company}</p>
                                </div>
                                <div className="text-right self-end sm:self-auto">
                                    <span className="text-xs md:text-sm text-gray-500 block sm:inline-block">{job.date}</span>
                                    <p className="text-xs md:text-sm text-gray-600">{job.applicants} applicants</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;