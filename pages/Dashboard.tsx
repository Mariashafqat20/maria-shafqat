import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../services/authContext';
import * as storage from '../services/storage';
import { Survey, UserRole, User } from '../types';
import { Button } from '../components/Button';
import { Plus, Edit2, Trash2, Eye, BarChart2, Share2, Clipboard, Users, FileText, Activity, Shield, Copy, Settings, Search } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [totalResponses, setTotalResponses] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeAdminTab, setActiveAdminTab] = useState<'overview' | 'users'>('overview');

  const fetchData = async () => {
    try {
      const allSurveys = await storage.getSurveys();
      const allRes = await storage.getAllResponses();
      
      if (user?.role === UserRole.ADMIN) {
        setSurveys(allSurveys);
        setAllUsers(storage.getUsers());
        setTotalResponses(allRes.length);
      } else {
        const mySurveys = allSurveys.filter(s => s.creatorId === user?.id);
        setSurveys(mySurveys);
        // Only count responses for my surveys
        const mySurveyIds = mySurveys.map(s => s.id);
        setTotalResponses(allRes.filter(r => mySurveyIds.includes(r.surveyId)).length);
      }
    } catch (error) {
      console.error("Failed to load data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this survey? This cannot be undone.")) {
      await storage.deleteSurvey(id);
      fetchData();
    }
  };

  const handleDeleteUser = async (userId: string) => {
      if(window.confirm("Are you sure you want to delete this user?")) {
          await storage.deleteUser(userId);
          fetchData();
      }
  }

  const copyLink = (id: string) => {
    const url = `${window.location.origin}/#/survey/${id}`;
    navigator.clipboard.writeText(url);
    alert("Survey link copied to clipboard!");
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-64 gap-3">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
        <p className="text-slate-500 text-sm">Loading dashboard...</p>
      </div>
    );
  }

  // --- ADMIN VIEW ---
  if (user?.role === UserRole.ADMIN) {
      return (
          <div className="space-y-8 animate-fade-in-up">
              {/* Header Section */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-center gap-6">
                  <div className="flex items-center gap-4">
                      <div className="p-3 bg-slate-900 text-white rounded-xl shadow-lg shadow-slate-900/20">
                          <Shield className="w-8 h-8" />
                      </div>
                      <div>
                        <h1 className="text-2xl font-bold text-slate-900">Admin Portal</h1>
                        <p className="text-slate-500">Welcome back, Administrator.</p>
                      </div>
                  </div>
                  
                  <div className="flex bg-slate-100 p-1 rounded-lg">
                      <button 
                        onClick={() => setActiveAdminTab('overview')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeAdminTab === 'overview' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                          Overview
                      </button>
                      <button 
                        onClick={() => setActiveAdminTab('users')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeAdminTab === 'users' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                          User Management
                      </button>
                  </div>
              </div>

              {activeAdminTab === 'overview' ? (
                <div className="animate-fade-in">
                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-all group">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Total Users</p>
                                    <h3 className="text-3xl font-extrabold text-slate-900">{allUsers.length}</h3>
                                </div>
                                <div className="p-3 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                    <Users className="w-6 h-6" />
                                </div>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-all group">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Total Surveys</p>
                                    <h3 className="text-3xl font-extrabold text-slate-900">{surveys.length}</h3>
                                </div>
                                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                    <FileText className="w-6 h-6" />
                                </div>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-all group">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Total Responses</p>
                                    <h3 className="text-3xl font-extrabold text-slate-900">{totalResponses}</h3>
                                </div>
                                <div className="p-3 bg-green-50 text-green-600 rounded-xl group-hover:bg-green-600 group-hover:text-white transition-colors">
                                    <Activity className="w-6 h-6" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Master Survey Table */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <div>
                                <h2 className="text-lg font-bold text-slate-800">All System Surveys</h2>
                                <p className="text-sm text-slate-500">Monitor content across the platform</p>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-xs">
                                        <th className="px-8 py-4 font-semibold">Title</th>
                                        <th className="px-8 py-4 font-semibold">Creator</th>
                                        <th className="px-8 py-4 font-semibold">Status</th>
                                        <th className="px-8 py-4 font-semibold">Date</th>
                                        <th className="px-8 py-4 font-semibold text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {surveys.map(survey => {
                                        const creator = allUsers.find(u => u.id === survey.creatorId)?.username || 'Unknown';
                                        return (
                                            <tr key={survey.id} className="hover:bg-slate-50 transition-colors">
                                                <td className="px-8 py-4 font-medium text-slate-900">{survey.title}</td>
                                                <td className="px-8 py-4 text-slate-600">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-xs text-slate-600 font-bold">
                                                            {creator.charAt(0).toUpperCase()}
                                                        </div>
                                                        {creator}
                                                    </div>
                                                </td>
                                                <td className="px-8 py-4">
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                                        survey.status === 'published' ? 'bg-green-100 text-green-700' :
                                                        survey.status === 'closed' ? 'bg-red-100 text-red-700' :
                                                        'bg-slate-100 text-slate-600'
                                                    }`}>
                                                        {survey.status}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-4 text-slate-500">{new Date(survey.createdAt).toLocaleDateString()}</td>
                                                <td className="px-8 py-4 text-right">
                                                    <button onClick={() => handleDelete(survey.id)} className="text-slate-400 hover:text-red-600 transition-colors">
                                                        <Trash2 className="w-4 h-4"/>
                                                    </button>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
              ) : (
                <div className="animate-fade-in bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50">
                        <h2 className="text-lg font-bold text-slate-800">User Directory</h2>
                        <p className="text-sm text-slate-500">Manage registered accounts</p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-xs">
                                    <th className="px-8 py-4 font-semibold">User</th>
                                    <th className="px-8 py-4 font-semibold">Email</th>
                                    <th className="px-8 py-4 font-semibold">Role</th>
                                    <th className="px-8 py-4 font-semibold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {allUsers.map(u => (
                                    <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-8 py-4 font-medium text-slate-900 flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-500">
                                                {u.username.charAt(0).toUpperCase()}
                                            </div>
                                            {u.username}
                                        </td>
                                        <td className="px-8 py-4 text-slate-600">{u.email}</td>
                                        <td className="px-8 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                                u.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-600'
                                            }`}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="px-8 py-4 text-right">
                                            {u.id !== user.id && (
                                                <button onClick={() => handleDeleteUser(u.id)} className="text-slate-400 hover:text-red-600 transition-colors">
                                                    <Trash2 className="w-4 h-4"/>
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
              )}
          </div>
      );
  }

  // --- USER VIEW ---
  return (
    <div className="animate-fade-in-up space-y-10">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl p-8 text-white shadow-xl shadow-slate-900/10">
            <div>
                <h1 className="text-3xl font-bold mb-2">Hello, {user?.username} 👋</h1>
                <p className="text-slate-300 max-w-lg">Ready to create your next big survey? Check out your templates or start from scratch.</p>
            </div>
            <Link to="/create">
                <Button size="lg" className="bg-white text-slate-900 hover:bg-slate-100 hover:text-slate-900 border-none shadow-none font-bold">
                    <Plus className="w-5 h-5 mr-2" />
                    Create Survey
                </Button>
            </Link>
        </div>

        {/* Templates Section (Mock) */}
        <div>
            <div className="flex items-center gap-2 mb-4">
                <div className="p-1.5 bg-indigo-100 text-indigo-600 rounded-lg">
                    <Copy className="w-4 h-4" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Quick Start Templates</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    {name: 'Customer Feedback', color: 'bg-blue-500'}, 
                    {name: 'Event Registration', color: 'bg-purple-500'}, 
                    {name: 'Product Research', color: 'bg-orange-500'},
                    {name: 'Employee Satisfaction', color: 'bg-green-500'}
                ].map((t, i) => (
                    <Link to="/create" key={i} className="group relative overflow-hidden rounded-xl h-32 flex items-end p-4 shadow-sm hover:shadow-lg transition-all border border-slate-200">
                         <div className={`absolute top-0 right-0 p-10 opacity-10 rounded-full transform translate-x-4 -translate-y-4 ${t.color}`}></div>
                         <div className={`absolute top-0 left-0 w-1 h-full ${t.color}`}></div>
                         <div>
                             <p className="font-bold text-slate-800 group-hover:text-primary-600 transition-colors">{t.name}</p>
                             <p className="text-xs text-slate-500 mt-1 group-hover:translate-x-1 transition-transform">Use Template →</p>
                         </div>
                    </Link>
                ))}
            </div>
        </div>

      {/* My Surveys Section */}
      <div>
        <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
                <div className="p-1.5 bg-primary-100 text-primary-600 rounded-lg">
                    <Clipboard className="w-4 h-4" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Recent Surveys</h2>
            </div>
            {/* Search Bar (Visual only) */}
            <div className="relative hidden md:block">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="text" placeholder="Search surveys..." className="pl-9 pr-4 py-1.5 rounded-full border border-slate-200 text-sm focus:outline-none focus:border-primary-500 bg-white" />
            </div>
        </div>

        {surveys.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300 hover:border-slate-400 transition-colors">
            <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clipboard className="w-10 h-10 text-slate-300" />
            </div>
            <h3 className="text-lg font-medium text-slate-900 mb-1">No surveys created yet</h3>
            <p className="text-slate-500 mb-6 text-sm">Start collecting data today.</p>
            <Link to="/create">
                <Button variant="secondary" size="sm">Start from Scratch</Button>
            </Link>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {surveys.map((survey) => (
                <div key={survey.id} className="glass-card bg-white rounded-2xl shadow-sm border border-slate-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col group relative overflow-hidden">
                {/* Status Indicator Dot */}
                <div className="absolute top-4 right-4">
                     <span className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-bold ${
                        survey.status === 'published' ? 'bg-green-100 text-green-700' :
                        survey.status === 'closed' ? 'bg-red-100 text-red-700' :
                        'bg-slate-100 text-slate-600'
                    }`}>
                        {survey.status}
                    </span>
                </div>

                <div className="p-6 flex-grow">
                    <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 mb-4 flex items-center justify-center text-slate-500 font-bold text-lg">
                        {survey.title.charAt(0)}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2 line-clamp-1 group-hover:text-primary-600 transition-colors">{survey.title}</h3>
                    <p className="text-slate-500 text-sm line-clamp-2 h-10">{survey.description || 'No description provided.'}</p>
                    
                    <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-4 text-xs text-slate-400 font-medium">
                        <span className="flex items-center gap-1"><Activity className="w-3 h-3" /> 0 Responses</span>
                        <span>{new Date(survey.createdAt).toLocaleDateString()}</span>
                    </div>
                </div>
                
                <div className="bg-slate-50/80 p-4 border-t border-slate-100 flex justify-between items-center backdrop-blur-sm">
                    <div className="flex gap-2">
                        <Link to={`/edit/${survey.id}`}>
                            <button className="p-2 text-slate-500 hover:text-white hover:bg-slate-900 rounded-lg transition-all" title="Edit">
                            <Edit2 className="w-4 h-4" />
                            </button>
                        </Link>
                        <Link to={`/analytics/${survey.id}`}>
                            <button className="p-2 text-slate-500 hover:text-white hover:bg-indigo-600 rounded-lg transition-all" title="Analytics">
                            <BarChart2 className="w-4 h-4" />
                            </button>
                        </Link>
                    </div>
                    
                    <div className="flex gap-2">
                         <Link to={`/survey/${survey.id}`} target="_blank">
                            <button className="p-2 text-slate-500 hover:text-white hover:bg-green-600 rounded-lg transition-all" title="Preview">
                            <Eye className="w-4 h-4" />
                            </button>
                        </Link>
                        <button onClick={() => handleDelete(survey.id)} className="p-2 text-slate-500 hover:text-white hover:bg-red-600 rounded-lg transition-all" title="Delete">
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                </div>
                </div>
            ))}
            </div>
        )}
      </div>
    </div>
  );
};