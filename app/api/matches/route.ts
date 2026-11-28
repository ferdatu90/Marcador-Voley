import { neon } from "@neondatabase/serverless";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "DATABASE_URL no está configurada." }, { status: 503 });
  try {
    const data = await request.json();
    const sql = neon(process.env.DATABASE_URL);
    const rows = await sql`INSERT INTO matches (blue_name, red_name, blue_score, red_score, blue_sets, red_sets, duration_seconds, best_of, set_target) VALUES (${data.blueName}, ${data.redName}, ${data.blueScore}, ${data.redScore}, ${data.blueSets}, ${data.redSets}, ${data.seconds}, ${data.bestOf}, ${data.setTarget}) RETURNING id, created_at`;
    return NextResponse.json({ match: rows[0] }, { status: 201 });
  } catch (error) {
    console.error("Error guardando el partido:", error);
    return NextResponse.json({ error: "No fue posible guardar el partido." }, { status: 500 });
  }
}
