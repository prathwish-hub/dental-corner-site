
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reports</h1>
        <p className="text-muted-foreground">
          Generate and view reports for your clinic.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Coming Soon</CardTitle>
          <CardDescription>
            This section is under construction. Advanced reporting features will be available here shortly.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>We are working on bringing you insightful reports to help you manage your clinic more effectively.</p>
        </CardContent>
      </Card>
    </div>
  );
}
