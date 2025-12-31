
const MONDAY_API_KEY = process.env.MONDAY_API_KEY;
const MONDAY_API_URL = 'https://api.monday.com/v2';
const MONDAY_BOARD_ID = process.env.MONDAY_BOARD_ID;

const query = `query {
  boards (ids: [${MONDAY_BOARD_ID}]) {
    name
    columns {
      id
      title
      type
    }
  }
}`;

async function run() {
    if (!MONDAY_API_KEY || !MONDAY_BOARD_ID) {
        console.error('Missing API Key or Board ID');
        return;
    }

    try {
        const res = await fetch(MONDAY_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': MONDAY_API_KEY,
            },
            body: JSON.stringify({ query }),
        });
        const data = await res.json();
        if (data.errors) {
            console.error(JSON.stringify(data.errors, null, 2));
            return;
        }

        const columns = data.data.boards[0].columns;

        console.log('--- People Columns ---');
        console.log(columns.filter(c => c.type === 'people'));

        console.log('--- Columns with "Sales" ---');
        console.log(columns.filter(c => c.title.toLowerCase().includes('sales')));

        console.log('--- Columns with "Design" ---');
        console.log(columns.filter(c => c.title.toLowerCase().includes('design')));

        console.log('--- Columns with "BP" ---');
        console.log(columns.filter(c => c.title.toLowerCase().includes('bp')));

        console.log('--- Columns with "Construction" ---');
        console.log(columns.filter(c => c.title.toLowerCase().includes('construction')));

        console.log('--- Columns with "PC" or "Practical" ---');
        console.log(columns.filter(c => c.title.toLowerCase().includes('pc') || c.title.toLowerCase().includes('practical')));

        console.log('--- Date Columns ---');
        console.log(columns.filter(c => c.type === 'date'));

    } catch (error) {
        console.error(error);
    }
}

run();
