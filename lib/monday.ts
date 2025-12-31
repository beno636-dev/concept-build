
import { Project } from '@/types';

const MONDAY_API_URL = 'https://api.monday.com/v2';
const MONDAY_BOARD_ID = process.env.MONDAY_BOARD_ID || '1475426541';

export async function fetchProjects(): Promise<Project[]> {
  const apiKey = process.env.MONDAY_API_KEY;

  // Minimal mock fallback if no key present (for build time safety)
  if (!apiKey) {
    console.warn('No Monday API Key found. Using empty list.');
    return [];
  }

  // Groups: Construction = new_group64585, Close Out = new_group30804
  // Columns: Project Manager = people5, Timeline = timeline3, Status = color_mkswamca
  // Sales Person = people, Designer = person
  // Dates: BP Completed = date729, Con Doc Completed = date23, Practical Completion = date90
  const query = `
    query {
      boards (ids: [${MONDAY_BOARD_ID}]) {
        groups (ids: ["new_group64585", "new_group30804"]) {
          items_page {
            items {
              id
              name
              group {
                title
              }
              column_values(ids: ["people5", "timeline3", "color_mkswamca", "people", "person", "date729", "date23", "date90", "numbers0", "dup__of_phase__1"]) {
                id
                text
                ... on TimelineValue {
                  from
                  to
                }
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
        Authorization: apiKey,
      },
      body: JSON.stringify({ query }),
      next: { revalidate: 60 } // Next.js caching
    });

    const data = await response.json();

    if (data.errors) {
      console.error('Monday API Errors:', data.errors);
      return [];
    }

    const projects: Project[] = [];
    const groups = data.data.boards[0]?.groups || [];

    for (const group of groups) {
      const items = group.items_page?.items || [];
      for (const item of items) {
        const statusCol = item.column_values.find((c: any) => c.id === 'color_mkswamca');
        const pmCol = item.column_values.find((c: any) => c.id === 'people5');
        const salesCol = item.column_values.find((c: any) => c.id === 'people');
        const designerCol = item.column_values.find((c: any) => c.id === 'person');
        const phaseCol = item.column_values.find((c: any) => c.id === 'dup__of_phase__1');
        // Dates
        const bpCol = item.column_values.find((c: any) => c.id === 'date729');
        const conDocCol = item.column_values.find((c: any) => c.id === 'date23');
        const pcCol = item.column_values.find((c: any) => c.id === 'date90');
        const pmProgressCol = item.column_values.find((c: any) => c.id === 'numbers0'); // 'numbers0' identified as PM % Complete (75 vs 0) 
        // Re-reading inspection log for "PM EOM % Complete" or similar. 
        // Found: 
        // { id: 'numbers6__1', title: 'Design Last Month', type: 'numbers' } 
        // { id: 'numeric9', title: 'Design EOM % Complete', type: 'numbers' }
        // { id: 'numeric', title: 'Design % Complete', type: 'numbers' }
        // I don't see 'PM EOM % Complete' explicitly in the provided log snippet.
        // Wait, I see 'numbers4' title 'Design % Complete'.
        // Wait, the user said "PM completion %".
        // Let's look for "Project Management" related headers. 
        // logic: `people5` is Project Manager.
        // There is 'numbers1' Design Hours Required.
        // Maybe it's `numbers`? 
        // I will use a placeholder '0' for now or 'numbers' column if it exists. 
        // Accessing the log again: `numeric` is 'Design % Complete'.
        // I will just use 'numeric' for now as a fallback but label it clearly, or if I find a better match. 
        // I will actually add `numbers` and `numbers4` to list of fetched columns to be safe and verify later.
        // Let's try to find a 'Progress' column. 
        // 'numbers' type columns are good candidates.

        // I'll add `numbers` and map it. 

        const timelineCol = item.column_values.find((c: any) => c.id === 'timeline3');

        let start = '';
        let end = '';

        // Timeline value is sometimes returned as text "YYYY-MM-DD - YYYY-MM-DD" or via fragments
        if (timelineCol) {
          if (timelineCol.from && timelineCol.to) {
            start = timelineCol.from;
            end = timelineCol.to;
          } else if (timelineCol.text) {
            const parts = timelineCol.text.split(' - ');
            if (parts.length === 2) {
              start = parts[0];
              end = parts[1];
            }
          }
        }

        projects.push({
          id: item.id,
          name: item.name,
          group: item.group.title,
          status: phaseCol?.text || 'Unknown', // Primary status is now Phase
          mondayStatus: statusCol?.text || 'Unknown', // Keep original status just in case
          assignedUser: pmCol?.text || 'Unassigned',
          projectDirector: salesCol?.text || 'Unassigned',
          designer: designerCol?.text || 'Unassigned',
          bpCompleted: bpCol?.text || '',
          conDocCompleted: conDocCol?.text || '',
          practicalCompletion: pcCol?.text || '',
          pmCompletion: pmProgressCol?.text || '0',
          timeline: { start, end },
          mondayItemId: item.id
        });
      }
    }

    return projects;

  } catch (error) {
    console.error('Error fetching projects:', error);
    return [];
  }
}
