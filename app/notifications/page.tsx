import Notifications from "@/components/notifications/notifications";
import ProtectedRoute from "@/components/protectedRouter";

function NotificationsPage() {
  return (
    <ProtectedRoute>
      <Notifications />
    </ProtectedRoute>
  );
}

export default NotificationsPage;
