import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const fen = url.searchParams.get('fen');
    const depth = url.searchParams.get('depth');

    // Ensure FEN and depth are provided
    if (!fen || !depth) {
      return NextResponse.json({ success: false, error: 'Missing parameter' }, { status: 400 });
    }

    // Log the received parameters
    console.log('Received FEN:', fen, 'Depth:', depth);

    // Call the Stockfish API with the FEN and depth
    const stockfishApiUrl = 'https://stockfish.online/api/s/v2.php'; // External API URL
    const apiUrl = new URL(stockfishApiUrl);
    apiUrl.searchParams.set('fen', fen);
    apiUrl.searchParams.set('depth', depth);

    const apiResponse = await fetch(apiUrl.toString(), { method: 'GET' });

    const data = await apiResponse.json();

    if (data.success) {
      // Return all data from Stockfish API response
      return NextResponse.json({
        success: true,
        evaluation: data.evaluation,
        mate: data.mate,
        bestmove: data.bestmove,
        continuation: data.continuation,
      });
    } else {
      return NextResponse.json({ success: false, error: data.error }, { status: 500 });
    }
  } catch (error) {
    console.error('Error in Stockfish API request:', error);
    return NextResponse.json({ success: false, error: 'Failed to process the request' }, { status: 500 });
  }
}
