import React from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Users, Zap, ShieldCheck } from 'lucide-react';

export const Landing: React.FC = () => {
  return (
    <div className="min-h-[80vh] flex flex-col justify-center items-center">
      <div className="text-center max-w-3xl mx-auto px-4 animate-fade-in-up">
        
        {/* Hero Icon */}
        <div className="bg-primary-50 w-24 h-24 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner rotate-3 hover:rotate-6 transition-transform duration-300">
          <BarChart3 className="w-12 h-12 text-primary-600" />
        </div>

        {/* Hero Text */}
        <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6 tracking-tight">
          Surveys made <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-indigo-600">simple & beautiful.</span>
        </h1>
        <p className="text-lg text-slate-600 mb-10 max-w-xl mx-auto leading-relaxed">
          Create professional surveys, collect responses, and analyze data with our powerful full-stack engineering project.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
          <Link 
            to="/login"
            className="w-full sm:w-auto px-8 py-4 bg-white text-slate-800 font-bold rounded-xl shadow-lg hover:shadow-xl hover:bg-slate-50 transition-all border border-slate-200 flex items-center justify-center gap-2 group"
          >
            Login to Account
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </Link>
          <Link 
            to="/register"
            className="w-full sm:w-auto px-8 py-4 bg-slate-900 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
          >
            Create Free Account
          </Link>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="bg-white/80 backdrop-blur p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <div className="bg-blue-100 w-10 h-10 rounded-lg flex items-center justify-center mb-4 text-blue-600">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">Fast Creation</h3>
            <p className="text-sm text-slate-500">Drag & drop builder with instant preview.</p>
          </div>
          <div className="bg-white/80 backdrop-blur p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <div className="bg-indigo-100 w-10 h-10 rounded-lg flex items-center justify-center mb-4 text-indigo-600">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">Role Based</h3>
            <p className="text-sm text-slate-500">Distinct dashboards for Admins and Users.</p>
          </div>
          <div className="bg-white/80 backdrop-blur p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <div className="bg-green-100 w-10 h-10 rounded-lg flex items-center justify-center mb-4 text-green-600">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">Analytics</h3>
            <p className="text-sm text-slate-500">Real-time charts and data visualization.</p>
          </div>
        </div>

      </div>
    </div>
  );
};