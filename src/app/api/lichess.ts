export const postChessApi = async (data: { fen: string; depth: number }) => {
    try {
      const response = await fetch('https://chess-api.com/v1', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error fetching chess analysis:', error);
      return { success: false, error };
    }
  };
