import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const userId = searchParams.get("userId");

  // Ensure userId is provided
  if (!userId) {
    return NextResponse.json({ error: "UserId is required." }, { status: 400 });
  }

  try {
    const response = await fetch(
      `https://www.chess.com/callback/user/games?locale=en_US&all=1&userId=${userId}`
    );

    // Check if the response from Chess.com API is successful
    if (!response.ok) {
      throw new Error(`Chess API error: ${response.statusText}`);
    }

    // Parse the data from the response
    const data = await response.json();

    // Return the data to the client
    return NextResponse.json(data);
  } catch (error: unknown) {
    // Handle any errors and return them
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
