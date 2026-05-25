import { redirect } from "next/navigation";
import { getSession } from "@/server/auth";
import { GameForm } from "@/features/games/game-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function NewGamePage() {
  const session = await getSession();
  if (!session?.user || session.user.role !== "ADMIN") redirect("/");

  return (
    <div className="container max-w-3xl py-10">
      <Card>
        <CardHeader>
          <CardTitle>Add a game</CardTitle>
        </CardHeader>
        <CardContent>
          <GameForm />
        </CardContent>
      </Card>
    </div>
  );
}
