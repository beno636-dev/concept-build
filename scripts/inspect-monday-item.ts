import * as fs from 'fs';
import * as path from 'path';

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
const MONDAY_API_KEY = process.env.MONDAY_API_KEY || '';

async function run() {
    const itemId = "8513645021"; // The item ID reported by user
    const query = `
    query {
      items (ids: [${itemId}]) {
        name
        url
        column_values {
          id
          text
          type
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
        const item = data.data.items[0];

        console.log(`Item: ${item.name}`);
        console.log(`URL: ${item.url}`);

        // Log ALL numeric columns or columns with "Complete" in them
        console.log("--- ALL COLUMNS ---");
        item.column_values.forEach((col: any) => {
            console.log(`${col.id} (${col.type}): ${col.text}`);
        });

    } catch (error) {
        console.error('Error:', error);
    }
}

run();

export { };
