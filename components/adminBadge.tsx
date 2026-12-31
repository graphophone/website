import { Badge } from "./ui/badge";

function AdminBadge({ email }: { email: string }) {
  return (
    <Badge variant="outline" className="shrink text-foreground">
      <span className="truncate">admin ({email})</span>
    </Badge>
  );
}

export default AdminBadge;
