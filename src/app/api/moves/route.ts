import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
    const { searchParams } = req.nextUrl;
    const userId = searchParams.get("userId");

    // Ensure userId is provided
    if (!userId) {
      return NextResponse.json({ error: "UserId is required." }, { status: 400 });
    }
    try {
      // URL to fetch data from
      const response = await fetch('https://api.chess.com/pub/player/YashRathod007/games');

      // Check if the response is ok
      if (!response.ok) {
        throw new Error('Failed to fetch data');
      }

      // Parse the JSON data
      const data = await response.json();

      // Send the fetched data as a response
      return NextResponse.json(data);
    } catch (error: unknown) {
        // Handle any errors and return them
        return NextResponse.json({ error: (error as Error).message }, { status: 500 });
      }
  }
