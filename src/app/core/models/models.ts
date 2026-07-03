// Mirrors the DTOs in the StudyAbroadApi backend.

export interface Student {
  id: number;
  fullName: string;
  highSchool: string;
  gpa: number;
  satScore: number;
  createdAt: string;
}

export interface StudentCreate {
  fullName: string;
  highSchool: string;
  gpa: number;
  satScore: number;
}

export type StudentUpdate = StudentCreate;

export interface University {
  id: number;
  name: string;
  state: string;
  acceptanceRate: string;
  minGPA: number;
  minSAT: number;
  major: string;
  tier: string;
  ranking: number;
  type: string;
}

export interface UniversityCreate {
  name: string;
  state: string;
  acceptanceRate: string;
  minGPA: number;
  minSAT: number;
  major: string;
  tier: string;
  ranking: number;
  type: string;
}

export type UniversityUpdate = UniversityCreate;

export interface RecommendationRequest {
  fullName: string;
  highSchool: string;
  gpa: number;
  satScore: number;
}

export interface RecommendationResponse {
  studentName: string;
  gpa: number;
  satScore: number;
  recommendedUniversities: University[];
}

export interface AuthResponse {
  token: string;
}

export interface Profile {
  id: number;
  fullName: string;
  highSchool: string;
  gpa: number;
  satScore: number;
  createdAt: string;
  userId: number;
}

export interface ProfileUpsert {
  fullName: string;
  highSchool: string;
  gpa: number;
  satScore: number;
}
