import {
  evaluateAndGetAchievements,
  joinChallenge,
  leaveChallenge,
  listChallenges,
  listMyChallenges,
} from '../services/challengeService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listChallengesHandler = asyncHandler(async (req, res) => {
  const items = await listChallenges(req.user.id);
  res.status(200).json({ success: true, data: { items } });
});

export const listMyChallengesHandler = asyncHandler(async (req, res) => {
  const items = await listMyChallenges(req.user.id);
  res.status(200).json({ success: true, data: { items } });
});

export const joinChallengeHandler = asyncHandler(async (req, res) => {
  await joinChallenge(req.user.id, req.params.id);
  res.status(201).json({ success: true, message: 'Joined reading challenge.' });
});

export const leaveChallengeHandler = asyncHandler(async (req, res) => {
  await leaveChallenge(req.user.id, req.params.id);
  res.status(200).json({ success: true, message: 'Left reading challenge.' });
});

export const listAchievementsHandler = asyncHandler(async (req, res) => {
  const items = await evaluateAndGetAchievements(req.user.id);
  res.status(200).json({ success: true, data: { items } });
});

export const listMyAchievementsHandler = asyncHandler(async (req, res) => {
  const all = await evaluateAndGetAchievements(req.user.id);
  const items = all.filter((a) => a.earned);
  res.status(200).json({ success: true, data: { items } });
});
