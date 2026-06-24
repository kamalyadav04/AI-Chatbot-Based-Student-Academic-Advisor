import { getBranding } from '../config/appConfig.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const getPublicConfig = asyncHandler(async (req, res) => {
  const branding = getBranding();
  res.json({
    botName: branding.botName,
    tagline: branding.tagline,
    greeting: branding.greeting,
  });
});
