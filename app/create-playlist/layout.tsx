import ProtectedRoute from '@/components/protectedRouter'
import React from 'react'

function CreatePlaylistLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <div className="w-full h-full flex justify-center items-center">
        {children}
      </div>
    </ProtectedRoute>
  )
}

export default CreatePlaylistLayout
