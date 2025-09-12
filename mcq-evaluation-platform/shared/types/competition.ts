export interface Competition {
  _id: string;
  title: string;
  description: string;
  mcqUrls: string[];
  startDate: Date;
  endDate: Date;
  maxAttempts: number;
  isActive: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCompetitionRequest {
  title: string;
  description: string;
  mcqUrls: string[];
  startDate: string;
  endDate: string;
  maxAttempts: number;
}

export interface CompetitionStatus {
  DRAFT: "draft";
  SCHEDULED: "scheduled";
  ACTIVE: "active";
  ENDED: "ended";
  ARCHIVED: "archived";
}

export type CompetitionStatusType = keyof CompetitionStatus;
