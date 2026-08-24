import { redirect } from "next/navigation";
import { isoWeekStringFromDate } from "@/lib/week";

export default function Home() {
  redirect(`/w/${isoWeekStringFromDate(new Date())}`);
}
