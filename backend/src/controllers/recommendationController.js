import { recommendCourses } from '../services/recommendation/courseRecommendationService.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const getRecommendations = asyncHandler(async (req, res) => {
  const userProfile = req.body.userProfile || req.body;
  const limit = parseInt(req.query.limit, 10) || 5;
  const recommendations = recommendCourses(userProfile, limit);
  res.json({ recommendations, count: recommendations.length });
});
