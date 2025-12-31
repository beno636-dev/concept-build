const fs = require('fs');
const path = require('path');

// MANUAL ENV LOADING
try {
    const envPath = path.resolve(process.cwd(), '.env.local');
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach((line: string) => {
        const [key, value] = line.split('=');
        if (key && value) {
            process.env[key.trim()] = value.trim();
        }
    });
} catch (e) {
    console.log('No .env.local found');
}

const MONDAY_API_URL = 'https://api.monday.com/v2';
const MONDAY_BOARD_ID = process.env.MONDAY_BOARD_ID || '1475426541';
const MONDAY_API_KEY = process.env.MONDAY_API_KEY || '';

async function run() {
    if (!MONDAY_API_KEY) {
        console.error("Please set MONDAY_API_KEY env var");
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
        groups (ids: ["new_group64585", "new_group30804"]) {
          items_page(limit: 1) {
            items {
              id
              name
              column_values {
                id
                text
                value
              }
            }
          }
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
            console.error("Errors:", JSON.stringify(data.errors, null, 2));
        } else {
            const board = data.data.boards[0];
            console.log("Board Columns:");
            board.columns.forEach((c: any) => console.log(`- [${c.id}] ${c.title} (${c.type})`));

            console.log("\nSample Item Values:");
            const item = board.groups[0]?.items_page?.items[0];
            if (item) {
                console.log(`Item: ${item.name}`);
                item.column_values.forEach((cv: any) => {
                    const colDef = board.columns.find((c: any) => c.id === cv.id);
                    if (colDef) {
                        console.log(`  - ${colDef.title} [${cv.id}]: ${cv.text}`);
                    }
                });
            }
        }

    } catch (error) {
        console.error('Error:', error);
    }
}

run();

export { };
