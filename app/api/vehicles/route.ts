import { getVehicles } from "@/lib/content";

export const revalidate = 3600;
export const dynamic = "force-static";

/** The whole list for the vehicle picker, kept out of the pages because it can be long. */
export async function GET() {
  return Response.json((await getVehicles()).map(({ make, model, yearFrom, yearTo }) => [make, model, yearFrom, yearTo]));
}
