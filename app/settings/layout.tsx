import ProtectedRoute from '@/components/protectedRouter'
import SettingsSections from '@/components/settings/settingsSections'
import React from 'react'

function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <div className="w-full min-h-full flex flex-col gap-4.5">
        <SettingsSections />
        {children}
      </div>
    </ProtectedRoute>
  )
}

export default SettingsLayout
