import { redirect } from "next/navigation";
import { getSession } from "@/server/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TeamForm } from "@/features/teams/team-form";

export const dynamic = "force-dynamic";

export default async function NewTeamPage() {
  const session = await getSession();
  if (!session?.user) redirect("/auth/sign-in");
  return (
    <div className="container max-w-2xl py-10">
      <Card>
        <CardHeader>
          <CardTitle>Create a team</CardTitle>
        </CardHeader>
        <CardContent>
          <TeamForm />
        </CardContent>
      </Card>
    </div>
  );
}
