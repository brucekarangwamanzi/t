import { createContext, useContext, useReducer, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import api from '../services/api'

const SettingsContext = createContext()

const initialState = {
  settings: null,
  isLoading: false,
  error: null,
  isDirty: false,
  uploadProgress: {}
}

function settingsReducer(state, action) {
  switch (action.type) {
    case 'SET_SETTINGS':
      return {
        ...state,
        settings: action.payload,
        isDirty: false
      }
    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
        isDirty: true
      }
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload
      }
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload
      }
    case 'SET_UPLOAD_PROGRESS':
      return {
        ...state,
        uploadProgress: {
          ...state.uploadProgress,
          [action.payload.key]: action.payload.progress
        }
      }
    case 'CLEAR_UPLOAD_PROGRESS':
      return {
        ...state,
        uploadProgress: {}
      }
    case 'RESET_DIRTY':
      return {
        ...state,
        isDirty: false
      }
    default:
      return state
  }
}

export function SettingsProvider({ children }) {
  const [state, dispatch] = useReducer(settingsReducer, initialState)
  const queryClient = useQueryClient()

  // Fetch settings
  const { data: settingsData, isLoading, error } = useQuery(
    'settings',
    async () => {
      const response = await api.get('/settings')
      return response.data.data.settings
    },
    {
      onSuccess: (data) => {
        dispatch({ type: 'SET_SETTINGS', payload: data })
      },
      onError: (error) => {
        dispatch({ type: 'SET_ERROR', payload: error.message })
      }
    }
  )

  // Update settings mutation
  const updateSettingsMutation = useMutation(
    async (settingsData) => {
      const response = await api.put('/settings', settingsData)
      return response.data.data.settings
    },
    {
      onSuccess: (data) => {
        dispatch({ type: 'SET_SETTINGS', payload: data })
        queryClient.setQueryData('settings', data)
        toast.success('Settings updated successfully!')
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to update settings'
        toast.error(message)
        dispatch({ type: 'SET_ERROR', payload: message })
      }
    }
  )

  // Upload mutations
  const uploadHeroImagesMutation = useMutation(
    async ({ files, metadata }) => {
      const formData = new FormData()
      
      files.forEach((file, index) => {
        formData.append('images', file)
        if (metadata[index]) {
          Object.entries(metadata[index]).forEach(([key, value]) => {
            formData.append(`${key}_${index}`, value)
          })
        }
      })

      const response = await api.post('/settings/upload/hero-images', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          dispatch({
            type: 'SET_UPLOAD_PROGRESS',
            payload: { key: 'heroImages', progress }
          })
        }
      })
      
      return response.data.data
    },
    {
      onSuccess: (data) => {
        queryClient.invalidateQueries('settings')
        dispatch({ type: 'CLEAR_UPLOAD_PROGRESS' })
        toast.success('Hero images uploaded successfully!')
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to upload hero images'
        toast.error(message)
        dispatch({ type: 'CLEAR_UPLOAD_PROGRESS' })
      }
    }
  )

  const uploadHeroVideoMutation = useMutation(
    async ({ file, metadata }) => {
      const formData = new FormData()
      formData.append('video', file)
      
      Object.entries(metadata).forEach(([key, value]) => {
        formData.append(key, value)
      })

      const response = await api.post('/settings/upload/hero-video', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          dispatch({
            type: 'SET_UPLOAD_PROGRESS',
            payload: { key: 'heroVideo', progress }
          })
        }
      })
      
      return response.data.data
    },
    {
      onSuccess: (data) => {
        queryClient.invalidateQueries('settings')
        dispatch({ type: 'CLEAR_UPLOAD_PROGRESS' })
        toast.success('Hero video uploaded successfully!')
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to upload hero video'
        toast.error(message)
        dispatch({ type: 'CLEAR_UPLOAD_PROGRESS' })
      }
    }
  )

  const uploadBackgroundMutation = useMutation(
    async ({ file, metadata }) => {
      const formData = new FormData()
      formData.append('image', file)
      
      Object.entries(metadata).forEach(([key, value]) => {
        formData.append(key, value)
      })

      const response = await api.post('/settings/upload/background', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          dispatch({
            type: 'SET_UPLOAD_PROGRESS',
            payload: { key: 'background', progress }
          })
        }
      })
      
      return response.data.data
    },
    {
      onSuccess: (data) => {
        queryClient.invalidateQueries('settings')
        dispatch({ type: 'CLEAR_UPLOAD_PROGRESS' })
        toast.success('Background image uploaded successfully!')
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to upload background image'
        toast.error(message)
        dispatch({ type: 'CLEAR_UPLOAD_PROGRESS' })
      }
    }
  )

  const uploadLogoMutation = useMutation(
    async (files) => {
      const formData = new FormData()
      
      Object.entries(files).forEach(([type, file]) => {
        if (file) {
          formData.append(type, file)
        }
      })

      const response = await api.post('/settings/upload/logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          dispatch({
            type: 'SET_UPLOAD_PROGRESS',
            payload: { key: 'logo', progress }
          })
        }
      })
      
      return response.data.data
    },
    {
      onSuccess: (data) => {
        queryClient.invalidateQueries('settings')
        dispatch({ type: 'CLEAR_UPLOAD_PROGRESS' })
        toast.success('Logo uploaded successfully!')
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to upload logo'
        toast.error(message)
        dispatch({ type: 'CLEAR_UPLOAD_PROGRESS' })
      }
    }
  )

  // Delete media mutation
  const deleteMediaMutation = useMutation(
    async (mediaData) => {
      const response = await api.delete('/settings/media', { data: mediaData })
      return response.data.data
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('settings')
        toast.success('Media deleted successfully!')
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to delete media'
        toast.error(message)
      }
    }
  )

  const updateSettings = (settingsData) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: settingsData })
  }

  const saveSettings = () => {
    if (state.isDirty && state.settings) {
      updateSettingsMutation.mutate(state.settings)
    }
  }

  const uploadHeroImages = (files, metadata) => {
    uploadHeroImagesMutation.mutate({ files, metadata })
  }

  const uploadHeroVideo = (file, metadata) => {
    uploadHeroVideoMutation.mutate({ file, metadata })
  }

  const uploadBackground = (file, metadata) => {
    uploadBackgroundMutation.mutate({ file, metadata })
  }

  const uploadLogo = (files) => {
    uploadLogoMutation.mutate(files)
  }

  const deleteMedia = (mediaData) => {
    deleteMediaMutation.mutate(mediaData)
  }

  const value = {
    ...state,
    settings: state.settings || settingsData,
    isLoading: isLoading || state.isLoading,
    error: error || state.error,
    updateSettings,
    saveSettings,
    uploadHeroImages,
    uploadHeroVideo,
    uploadBackground,
    uploadLogo,
    deleteMedia,
    isSaving: updateSettingsMutation.isLoading,
    isUploading: uploadHeroImagesMutation.isLoading || 
                 uploadHeroVideoMutation.isLoading || 
                 uploadBackgroundMutation.isLoading || 
                 uploadLogoMutation.isLoading
  }

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  const context = useContext(SettingsContext)
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider')
  }
  return context
}