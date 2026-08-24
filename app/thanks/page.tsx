import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { isValidWeekString, weekRangeLabel } from "@/lib/week";

export default async function ThanksPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string; author?: string }>;
}) {
  const { week, author } = await searchParams;
  const validWeek = week && isValidWeekString(week) ? week : null;

  return (
    <main className="mx-auto flex min-h-full w-full max-w-lg flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Thanks{author ? `, ${author}` : ""}!</h1>
      <p className="text-muted-foreground">
        {validWeek
          ? `Your update for ${weekRangeLabel(validWeek)} was submitted.`
          : "Your update was submitted."}
      </p>
      {validWeek && (
        <Link href={`/w/${validWeek}`} className={buttonVariants({ size: "lg" })}>
          Edit your submission
        </Link>
      )}
    </main>
  );
}
