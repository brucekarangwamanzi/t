import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { 
  History, 
  Download, 
  RotateCcw, 
  Trash2, 
  AlertTriangle,
  Clock,
  CheckCircle
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { hasPermission } from '../../utils/auth'
import { formatDate } from '../../utils/helpers'
import api from '../../services/api'
import toast from 'react-hot-toast'

const BackupItem = ({ backup, onRestore, onDelete, isRestoring }) => {
  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-white">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-3">
            <div className="flex-shrink-0">
              <div className="h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center">
                <History className="h-5 w-5 text-primary-600" />
              </div>
            </div>
            <div>
              <h4 className="font-medium text-gray-900">
                Backup Version {backup.version}
              </h4>
              <div className="flex items-center space-x-4 text-xs text-gray-500">
                <span className="flex items-center space-x-1">
                  <Clock className="h-3 w-3" />
                  <span>{formatDate(backup.date)}</span>
                </span>
                {backup.size && (
                  <span>Size: {backup.size}</span>
                )}
                {backup.type && (
                  <span className="capitalize">{backup.type}</span>
                )}
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => onRestore(backup)}
            disabled={isRestoring}
            className="btn-sm btn-outline flex items-center space-x-1"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Restore</span>
          </button>
          <button
            onClick={() => onDelete(backup)}
            className="btn-sm text-red-600 hover:text-red-700"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default function BackupTab() {
  const [showConfirmRestore, setShowConfirmRestore] = useState(null)
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const canManage = hasPermission(user, 'manage_settings')

  // Fetch backup history
  const { data: backups, isLoading } = useQuery(
    'backup-history',
    async () => {
      const response = await api.get('/settings/backups')
      return response.data.data.backups
    },
    {
      enabled: canManage
    }
  )

  // Create backup mutation
  const createBackupMutation = useMutation(
    async () => {
      // In a real app, this would call a dedicated backup endpoint
      const response = await api.put('/settings', {
        _createBackup: true
      })
      return response.data
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('backup-history')
        queryClient.invalidateQueries('settings')
        toast.success('Backup created successfully!')
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to create backup'
        toast.error(message)
      }
    }
  )

  // Restore backup mutation
  const restoreBackupMutation = useMutation(
    async (backup) => {
      const response = await api.post(`/settings/restore/${backup.id}`)
      return response.data
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('backup-history')
        queryClient.invalidateQueries('settings')
        setShowConfirmRestore(null)
        toast.success('Settings restored successfully!')
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to restore backup'
        toast.error(message)
      }
    }
  )

  // Delete backup mutation
  const deleteBackupMutation = useMutation(
    async (backup) => {
      const response = await api.delete(`/settings/backups/${backup.id}`)
      return response.data
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('backup-history')
        toast.success('Backup deleted successfully!')
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to delete backup'
        toast.error(message)
      }
    }
  )

  const handleCreateBackup = () => {
    createBackupMutation.mutate()
  }

  const handleRestore = (backup) => {
    setShowConfirmRestore(backup)
  }

  const confirmRestore = () => {
    if (showConfirmRestore) {
      restoreBackupMutation.mutate(showConfirmRestore)
    }
  }

  const handleDelete = (backup) => {
    if (confirm(`Are you sure you want to delete backup version ${backup.version}?`)) {
      deleteBackupMutation.mutate(backup)
    }
  }

  if (!canManage) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
          <p className="text-sm text-yellow-800">
            You don't have permission to manage backups. Contact your administrator for access.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="card-header">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="card-title flex items-center space-x-2">
                <History className="h-5 w-5" />
                <span>Backup Management</span>
              </h3>
              <p className="card-description">
                Create and manage backups of your settings
              </p>
            </div>
            <button
              onClick={handleCreateBackup}
              disabled={createBackupMutation.isLoading}
              className="btn-primary flex items-center space-x-2"
            >
              <Download className="h-4 w-4" />
              <span>
                {createBackupMutation.isLoading ? 'Creating...' : 'Create Backup'}
              </span>
            </button>
          </div>
        </div>
        <div className="card-content">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-start space-x-3">
              <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">What's backed up:</p>
                <ul className="list-disc list-inside text-xs space-y-1">
                  <li>Company information</li>
                  <li>Hero section settings</li>
                  <li>Theme configuration</li>
                  <li>SEO settings</li>
                  <li>All other configurations</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Backup History</h3>
          <p className="card-description">
            View and restore from previous backups
          </p>
        </div>
        <div className="card-content">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="spinner h-6 w-6" />
              <span className="ml-2 text-sm text-gray-600">Loading backup history...</span>
            </div>
          ) : backups && backups.length > 0 ? (
            <div className="space-y-3">
              {backups.map((backup) => (
                <BackupItem
                  key={backup.id}
                  backup={backup}
                  onRestore={handleRestore}
                  onDelete={handleDelete}
                  isRestoring={restoreBackupMutation.isLoading}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <History className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No backups available</p>
              <p className="text-sm text-gray-400 mt-1">
                Create your first backup to get started
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Backup Information</h3>
          <p className="card-description">
            Important information about backups
          </p>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">What's Included</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Company information and contact details</li>
                <li>• Hero section configuration</li>
                <li>• Theme colors and styling</li>
                <li>• SEO settings and metadata</li>
                <li>• All custom configurations</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">What's Not Included</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Uploaded media files</li>
                <li>• User accounts and permissions</li>
                <li>• System logs and analytics</li>
                <li>• Third-party integrations</li>
                <li>• Document references for significant changes</li>
              </ul>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Best Practices</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Create a backup before making major changes</li>
              <li>• Keep recent backups for quick rollback</li>
              <li>• Test restore functionality in a staging environment</li>
              <li>• Document changes for future reference</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Restore Confirmation Modal */}
      {showConfirmRestore && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="h-10 w-10 bg-yellow-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6 text-yellow-600" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900">Confirm Restore</h3>
                  <p className="text-sm text-gray-500">
                    This action cannot be undone
                  </p>
                </div>
              </div>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-yellow-800">
                  Are you sure you want to restore to Version {showConfirmRestore.version}?
                </p>
                <p className="text-xs text-yellow-600 mt-1">
                  Created: {formatDate(showConfirmRestore.date)}
                </p>
                <p className="text-xs text-yellow-600">
                  Your current settings will be backed up before restoring.
                </p>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowConfirmRestore(null)}
                  disabled={restoreBackupMutation.isLoading}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmRestore}
                  disabled={restoreBackupMutation.isLoading}
                  className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-md font-medium flex items-center space-x-2"
                >
                  {restoreBackupMutation.isLoading ? (
                    <>
                      <div className="spinner h-4 w-4" />
                      <span>Restoring...</span>
                    </>
                  ) : (
                    <>
                      <RotateCcw className="h-4 w-4" />
                      <span>Restore</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}