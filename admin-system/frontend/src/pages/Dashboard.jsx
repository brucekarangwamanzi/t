import { useState } from 'react'
import { useQuery } from 'react-query'
import { 
  Users, 
  Settings, 
  Image, 
  Video, 
  TrendingUp,
  Activity,
  Clock,
  CheckCircle
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useSettings } from '../contexts/SettingsContext'
import { formatDate } from '../utils/helpers'
import api from '../services/api'

const StatCard = ({ title, value, icon: Icon, trend, color = 'primary', delay = 0 }) => {
  const colorClasses = {
    primary: {
      gradient: 'bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700',
      shadow: 'shadow-blue-500/30 hover:shadow-blue-500/50',
      glow: 'hover:shadow-2xl hover:shadow-blue-500/25',
      ring: 'hover:ring-4 hover:ring-blue-500/20'
    },
    green: {
      gradient: 'bg-gradient-to-br from-emerald-500 via-green-600 to-teal-700',
      shadow: 'shadow-emerald-500/30 hover:shadow-emerald-500/50',
      glow: 'hover:shadow-2xl hover:shadow-emerald-500/25',
      ring: 'hover:ring-4 hover:ring-emerald-500/20'
    },
    blue: {
      gradient: 'bg-gradient-to-br from-sky-500 via-cyan-600 to-blue-700',
      shadow: 'shadow-sky-500/30 hover:shadow-sky-500/50',
      glow: 'hover:shadow-2xl hover:shadow-sky-500/25',
      ring: 'hover:ring-4 hover:ring-sky-500/20'
    },
    purple: {
      gradient: 'bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-700',
      shadow: 'shadow-purple-500/30 hover:shadow-purple-500/50',
      glow: 'hover:shadow-2xl hover:shadow-purple-500/25',
      ring: 'hover:ring-4 hover:ring-purple-500/20'
    }
  }

  const cardColors = colorClasses[color] || colorClasses.primary

  return (
    <div 
      className="group relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-sm border border-white/20 shadow-xl hover:scale-105 hover:-translate-y-2 transition-all duration-500 ease-out animate-fade-in-up cursor-pointer"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-50/50 to-white/30 group-hover:from-gray-100/50 group-hover:to-white/50 transition-all duration-500"></div>
      
      {/* Subtle pattern overlay */}
      <div className="absolute inset-0 bg-pattern-dots opacity-5 group-hover:opacity-10 transition-opacity duration-500"></div>
      
      <div className="relative p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-600 mb-2 tracking-wide uppercase">
              {title}
            </p>
            <div className="flex items-baseline space-x-2">
              <p className="text-4xl font-black text-gray-900 tracking-tight">
                {value}
              </p>
              {trend && (
                <div className="flex items-center space-x-1 px-2 py-1 bg-emerald-100 rounded-full">
                  <TrendingUp className="h-3 w-3 text-emerald-600" />
                  <span className="text-xs font-bold text-emerald-700">{trend}</span>
                </div>
              )}
            </div>
          </div>
          
          {/* Animated icon container */}
          <div className={`
            relative p-4 rounded-2xl text-white transform transition-all duration-500 
            ${cardColors.gradient} ${cardColors.shadow} ${cardColors.ring}
            group-hover:scale-110 group-hover:rotate-3 group-hover:-translate-y-1
            before:absolute before:inset-0 before:rounded-2xl before:bg-white/20 before:opacity-0 
            group-hover:before:opacity-100 before:transition-opacity before:duration-300
          `}>
            <Icon className="h-8 w-8 relative z-10 transform transition-transform duration-300 group-hover:scale-110" />
            
            {/* Pulsing glow effect */}
            <div className={`
              absolute inset-0 rounded-2xl ${cardColors.gradient} opacity-75 
              animate-pulse group-hover:animate-ping
            `}></div>
          </div>
        </div>
        
        {/* Bottom accent line */}
        <div className={`
          absolute bottom-0 left-0 h-1 bg-gradient-to-r ${cardColors.gradient} 
          transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left
        `}></div>
      </div>
    </div>
  )
}

const ActivityItem = ({ action, timestamp, user }) => (
  <div className="flex items-center space-x-3 py-3">
    <div className="flex-shrink-0">
      <div className="h-8 w-8 bg-primary-100 rounded-full flex items-center justify-center">
        <Activity className="h-4 w-4 text-primary-600" />
      </div>
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm text-gray-900">{action}</p>
      <p className="text-xs text-gray-500">by {user} • {formatDate(timestamp)}</p>
    </div>
  </div>
)

export default function Dashboard() {
  const { user } = useAuth()
  const { settings } = useSettings()

  // Fetch dashboard stats
  const { data: stats, isLoading: statsLoading } = useQuery(
    'dashboard-stats',
    async () => {
      // This would be replaced with actual API calls
      return {
        totalAdmins: 3,
        activeSettings: 1,
        mediaFiles: 12,
        lastUpdate: new Date().toISOString()
      }
    }
  )

  // Mock recent activity data
  const recentActivity = [
    {
      id: 1,
      action: 'Updated hero section images',
      user: `${user?.firstName} ${user?.lastName}`,
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 2,
      action: 'Changed company theme colors',
      user: `${user?.firstName} ${user?.lastName}`,
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 3,
      action: 'Updated company information',
      user: `${user?.firstName} ${user?.lastName}`,
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
    }
  ]

  const quickActions = [
    {
      title: 'Update Settings',
      description: 'Modify website settings and appearance',
      href: '/settings',
      icon: Settings,
      color: 'bg-primary-600'
    },
    {
      title: 'Upload Media',
      description: 'Add new images and videos',
      href: '/settings?tab=media',
      icon: Image,
      color: 'bg-green-600'
    },
    {
      title: 'Manage Profile',
      description: 'Update your admin profile',
      href: '/profile',
      icon: Users,
      color: 'bg-purple-600'
    }
  ]

  return (
    <div className="relative p-6 space-y-6 animate-fade-in">
      {/* Page-specific background enhancement */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-blue-400/5 to-transparent rounded-full blur-3xl animate-float"></div>
        <div className="absolute top-1/4 right-0 w-80 h-80 bg-gradient-to-bl from-purple-400/5 to-transparent rounded-full blur-3xl animate-float" style={{animationDelay: '2s'}}></div>
        <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-gradient-to-tr from-emerald-400/5 to-transparent rounded-full blur-3xl animate-float" style={{animationDelay: '4s'}}></div>
      </div>
      
      <div className="relative z-10">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-8 border border-white/20 shadow-xl animate-fade-in-down">
        {/* Background pattern */}
        <div className="absolute inset-0 bg-pattern-dots opacity-10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-400/10 to-purple-400/10 rounded-full blur-3xl"></div>
        
        <div className="relative z-10">
          <div className="flex items-center space-x-4 mb-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg">
              <Activity className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-black bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-800 bg-clip-text text-transparent tracking-tight">
                Dashboard
              </h1>
              <div className="flex items-center space-x-2 mt-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-green-600">System Online</span>
              </div>
            </div>
          </div>
          
          <p className="text-lg text-gray-700 font-medium">
            Welcome back, <span className="font-bold text-blue-600">{user?.firstName}</span>! 
            <br />
            <span className="text-base text-gray-600">Here's your admin panel overview and system status.</span>
          </p>
          
          {/* Quick stats bar */}
          <div className="flex items-center space-x-6 mt-6 pt-4 border-t border-gray-200/50">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-600">Last login: {formatDate(new Date())}</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-sm text-gray-600">All systems operational</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard
          title="Total Admins"
          value={stats?.totalAdmins || 3}
          icon={Users}
          color="primary"
          trend="+12%"
          delay={0}
        />
        <StatCard
          title="Active Settings"
          value={stats?.activeSettings || 8}
          icon={Settings}
          color="green"
          trend="+5%"
          delay={100}
        />
        <StatCard
          title="Media Files"
          value={stats?.mediaFiles || 24}
          icon={Image}
          color="blue"
          trend="+18%"
          delay={200}
        />
        <StatCard
          title="System Health"
          value="99.9%"
          icon={CheckCircle}
          color="purple"
          trend="+0.1%"
          delay={300}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-2">
          <div className="card-gradient animate-fade-in-up" style={{animationDelay: '400ms'}}>
            <div className="card-header">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl">
                  <Activity className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="card-title">Quick Actions</h3>
                  <p className="card-description">
                    Common tasks and shortcuts
                  </p>
                </div>
              </div>
            </div>
            <div className="card-content">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {quickActions.map((action, index) => {
                  const Icon = action.icon
                  return (
                    <a
                      key={action.title}
                      href={action.href}
                      className="group relative overflow-hidden p-6 bg-white/60 backdrop-blur-sm border border-white/20 rounded-2xl hover:bg-white/80 hover:scale-105 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300"
                      style={{animationDelay: `${500 + index * 100}ms`}}
                    >
                      {/* Background gradient on hover */}
                      <div className="absolute inset-0 bg-gradient-to-br from-gray-50/0 to-blue-50/0 group-hover:from-gray-50/50 group-hover:to-blue-50/30 transition-all duration-300"></div>
                      
                      <div className="relative z-10">
                        <div className="flex items-start space-x-4">
                          <div className={`
                            p-3 rounded-2xl text-white transform transition-all duration-300 
                            group-hover:scale-110 group-hover:rotate-3 group-hover:-translate-y-1
                            ${action.color.replace('bg-', 'bg-gradient-to-br from-')} to-opacity-80
                            shadow-lg group-hover:shadow-xl
                          `}>
                            <Icon className="h-6 w-6" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
                              {action.title}
                            </h4>
                            <p className="text-sm text-gray-600 leading-relaxed">
                              {action.description}
                            </p>
                          </div>
                        </div>
                        
                        {/* Arrow indicator */}
                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all duration-300">
                          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </a>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div>
          <div className="card-gradient animate-fade-in-up" style={{animationDelay: '500ms'}}>
            <div className="card-header">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl">
                  <Clock className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="card-title">Recent Activity</h3>
                  <p className="card-description">
                    Latest changes and updates
                  </p>
                </div>
              </div>
            </div>
            <div className="card-content">
              <div className="space-y-3">
                {recentActivity.map((activity, index) => (
                  <div 
                    key={activity.id}
                    className="group flex items-center space-x-4 p-3 rounded-xl bg-white/40 hover:bg-white/60 backdrop-blur-sm border border-white/20 hover:border-white/40 transition-all duration-300 hover:scale-102 hover:shadow-lg"
                    style={{animationDelay: `${600 + index * 100}ms`}}
                  >
                    <div className="flex-shrink-0">
                      <div className="h-10 w-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <Activity className="h-5 w-5 text-white" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                        {activity.action}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-xs text-gray-500">by {activity.user}</span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-500">{formatDate(activity.timestamp)}</span>
                      </div>
                    </div>
                    <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* View all button */}
              <div className="mt-4 pt-4 border-t border-gray-200/50">
                <button className="w-full text-sm font-medium text-blue-600 hover:text-blue-700 py-2 hover:bg-blue-50 rounded-lg transition-colors duration-200">
                  View All Activity →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="card-gradient animate-fade-in-up" style={{animationDelay: '600ms'}}>
        <div className="card-header">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl">
                <CheckCircle className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="card-title">System Status</h3>
                <p className="card-description">
                  Current system health and configuration
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2 px-3 py-1 bg-green-100 rounded-full">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-bold text-green-700">All Systems Operational</span>
            </div>
          </div>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: 'Database', status: 'Connected and operational', uptime: '99.9%' },
              { name: 'File Storage', status: 'Available and accessible', uptime: '99.8%' },
              { name: 'API Services', status: 'All endpoints responding', uptime: '100%' }
            ].map((service, index) => (
              <div 
                key={service.name}
                className="group p-4 bg-white/40 hover:bg-white/60 backdrop-blur-sm border border-white/20 hover:border-green-200 rounded-2xl transition-all duration-300 hover:scale-105 hover:shadow-lg"
                style={{animationDelay: `${700 + index * 100}ms`}}
              >
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 mt-1">
                    <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-bold text-gray-900 group-hover:text-green-600 transition-colors">
                        {service.name}
                      </p>
                      <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded-full">
                        {service.uptime}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {service.status}
                    </p>
                    
                    {/* Status bar */}
                    <div className="mt-3">
                      <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <div className="bg-gradient-to-r from-green-500 to-emerald-500 h-1.5 rounded-full animate-pulse" style={{width: service.uptime}}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Additional system info */}
          <div className="mt-6 pt-6 border-t border-gray-200/50">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="p-3 bg-blue-50 rounded-xl">
                <p className="text-2xl font-bold text-blue-600">5.2s</p>
                <p className="text-xs text-gray-600">Avg Response</p>
              </div>
              <div className="p-3 bg-green-50 rounded-xl">
                <p className="text-2xl font-bold text-green-600">24/7</p>
                <p className="text-xs text-gray-600">Monitoring</p>
              </div>
              <div className="p-3 bg-purple-50 rounded-xl">
                <p className="text-2xl font-bold text-purple-600">128GB</p>
                <p className="text-xs text-gray-600">Available</p>
              </div>
              <div className="p-3 bg-orange-50 rounded-xl">
                <p className="text-2xl font-bold text-orange-600">0</p>
                <p className="text-xs text-gray-600">Errors Today</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  )
}