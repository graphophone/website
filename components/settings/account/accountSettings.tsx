import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import ChangePasswordForm from "./changePasswordForm"
import DeleteAccountSection from "./deleteAccountSection"

function AccountSettings() {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Manage account</CardTitle>
      </CardHeader>
      <div className="grid grid-cols-1 md:grid-cols-2">
        <ChangePasswordForm />
        <DeleteAccountSection />
      </div>
    </Card>
  )
}

export default AccountSettings
