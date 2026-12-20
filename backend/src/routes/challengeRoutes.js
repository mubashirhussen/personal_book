import { Router } from 'express';
import {
  joinChallengeHandler,
  leaveChallengeHandler,
  listAchievementsHandler,
  listChallengesHandler,
  listMyAchievementsHandler,
  listMyChallengesHandler,
} from '../controllers/challengeController.js';
import { protect } from '../middleware/protect.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/communityValidator.js';

export const challengesRouter = Router();
challengesRouter.use(protect);
challengesRouter.get('/', listChallengesHandler);
challengesRouter.post('/:id/join', validate(idParamSchema), joinChallengeHandler);
challengesRouter.delete('/:id/leave', validate(idParamSchema), leaveChallengeHandler);

export const myChallengesRouter = Router();
myChallengesRouter.use(protect);
myChallengesRouter.get('/', listMyChallengesHandler);

export const achievementsRouter = Router();
achievementsRouter.use(protect);
achievementsRouter.get('/', listAchievementsHandler);

export const myAchievementsRouter = Router();
myAchievementsRouter.use(protect);
myAchievementsRouter.get('/', listMyAchievementsHandler);
