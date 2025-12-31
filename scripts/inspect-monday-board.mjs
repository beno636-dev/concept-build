
const MONDAY_API_KEY = process.env.MONDAY_API_KEY;
const MONDAY_BOARD_ID = process.env.MONDAY_BOARD_ID;
const MONDAY_API_URL = 'https://api.monday.com/v2';

async function inspectBoard() {
    if (!MONDAY_API_KEY || !MONDAY_BOARD_ID) {
        console.error('Missing API Key or Board ID');
        process.exit(1);
    }

    const query = `
    query {
      boards (ids: [${MONDAY_BOARD_ID}]) {
        name
        columns {
          id
          title
          type
        }
        groups {
          id
          title
        }
      }
    }
  `;

    try {
        const response = await fetch(MONDAY_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: MONDAY_API_KEY,
            },
            body: JSON.stringify({ query }),
        });

        const data = await response.json();
        if (data.errors) {
            console.error('API Errors:', JSON.stringify(data.errors, null, 2));
            return;
        }

        console.log(JSON.stringify(data.data.boards[0], null, 2));
    } catch (error) {
        console.error('Request failed:', error);
    }
}

inspectBoard();
