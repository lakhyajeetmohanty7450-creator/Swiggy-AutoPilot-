import { Router } from 'express';
import { scheduleStore } from '../db/scheduleStore.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { recommendMealForUser } from '../services/aiRecommendationService.js';
import { ValidationError } from '../services/scheduleService.js';

const router = Router();
router.use(requireAuth);

router.post('/recommend', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const [catalogue, storedPrefs, recentFoodIds] = await Promise.all([
      scheduleStore.listCatalogue(),
      scheduleStore.getFoodPreferences(userId, { dbClient: req.dbClient }),
      scheduleStore.listRecentRecommendedFoodIds(userId, 5),
    ]);

    const body = req.body || {};
    const mealType = body.meal_type || storedPrefs.meal_type || 'lunch';
    if (!['lunch', 'dinner'].includes(mealType)) {
      throw new ValidationError("meal_type must be 'lunch' or 'dinner'");
    }

    const preferences = {
      ...storedPrefs,
      daily_budget:
        body.daily_budget !== undefined ? Number(body.daily_budget) : storedPrefs.daily_budget,
      dietary_type: body.dietary_type || storedPrefs.dietary_type,
      preferred_cuisines: Array.isArray(body.preferred_cuisines)
        ? body.preferred_cuisines
        : storedPrefs.preferred_cuisines,
      disliked_items: Array.isArray(body.disliked_items)
        ? body.disliked_items
        : storedPrefs.disliked_items,
      variety_preference: body.variety_preference || storedPrefs.variety_preference,
    };

    const result = await recommendMealForUser({
      catalogue: catalogue.food_items,
      preferences,
      mealType,
      recentFoodIds,
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
