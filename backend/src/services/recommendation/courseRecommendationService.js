import { getKnowledgeBase } from '../knowledge/knowledgeBaseService.js';

/**
 * Content-based course recommendation using skill/interest overlap and prerequisite satisfaction.
 */
export function recommendCourses(userProfile, limit = 5) {
  const kb = getKnowledgeBase();
  const { interests = [], skills = [], pastCourses = [], degree } = userProfile;

  const userTerms = new Set(
    [...interests, ...skills].map((s) => s.toLowerCase().trim()).filter(Boolean)
  );
  const completed = new Set(pastCourses.map((c) => c.toUpperCase()));

  const scored = kb.courses.map((course) => {
    let score = 0;

    const courseSkills = course.skills.map((s) => s.toLowerCase());
    for (const term of userTerms) {
      if (courseSkills.some((s) => s.includes(term) || term.includes(s))) {
        score += 2;
      }
      if (course.title.toLowerCase().includes(term) || course.description.toLowerCase().includes(term)) {
        score += 1;
      }
    }

    const prereqsMet = course.prerequisites.every((p) => completed.has(p));
    if (!prereqsMet && course.prerequisites.length > 0) {
      score *= 0.3;
    } else if (prereqsMet) {
      score += 1;
    }

    if (degree) {
      const degreeReq = kb.degreeRequirements.find((d) =>
        d.degree.toLowerCase().includes(degree.toLowerCase())
      );
      if (degreeReq?.coreCourses?.includes(course.id)) {
        score += 3;
      }
    }

    if (completed.has(course.id)) {
      score = 0;
    }

    return { ...course, score, prerequisitesMet: prereqsMet };
  });

  return scored
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ score, prerequisitesMet, ...course }) => ({
      ...course,
      matchScore: Math.round(score * 10) / 10,
      prerequisitesMet,
    }));
}
