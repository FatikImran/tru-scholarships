export const scholarships = [
  { id: "hec", name: "HEC Need-Based Scholarship", maxIncome: 50_000, minCgpa: 2.5 },
  { id: "student-support", name: "Student Support Scholarship", maxIncome: 75_000, minCgpa: 2.75 },
  { id: "academic-excellence", name: "Academic Excellence Scholarship", maxIncome: 100_000, minCgpa: 3.5 },
] as const;

export type Scholarship = (typeof scholarships)[number];
export function findScholarship(id: string) {
  return scholarships.find(scholarship => scholarship.id === id);
}
