import ProtectedRoute from "@/components/protectedRouter";
import Reports from "@/components/reports/reports";

interface Props {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}

async function ReportsPage({ searchParams }: Props) {
  const { status, q, page } = await searchParams;

  return (
    <ProtectedRoute isAdminAllowed>
      <Reports
        status={status ?? ""}
        searchToken={q?.trim() ?? ""}
        page={Math.max(1, Math.trunc(Number(page)) || 1)}
      />
    </ProtectedRoute>
  );
}

export default ReportsPage;
