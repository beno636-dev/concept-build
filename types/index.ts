export interface Project {
  id: string;
  name: string;
  group: string; // "Construction" | "Close Out"
  timeline: {
    start: string;
    end: string;
  };
  status: string;
  assignedUser: string;
  siteAddress?: string;
  mondayStatus?: string;
  bpCompleted: string;
  conDocCompleted: string;
  practicalCompletion: string;
  pmCompletion: string;
  projectDirector: string;
  designer: string;
  mondayItemId: string;
  latestReport?: any; // Start vague, refine if needed
  lastReportDate?: Date;
}

export interface Report {
  id: string;
  projectId: string;
  date: string;
  workCompleted: string[];
  lookAhead: string[]; // "To be completed" for next week
  statusLights: {
    programme: 'green' | 'amber' | 'red';
    budget: 'green' | 'amber' | 'red';
    hns: 'green' | 'amber' | 'red'; // Health & Safety
    quality: 'green' | 'amber' | 'red';
  };
  risks: string;
  photos: SitePhoto[];
}

export interface SitePhoto {
  id: string;
  url: string;
  caption: string;
  timestamp: string;
}
