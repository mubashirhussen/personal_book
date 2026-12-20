import { loginUser, registerUser } from '../services/authService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
  getClearAuthCookieOptions,
} from '../utils/cookieOptions.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const { user, token } = await registerUser({ name, email, password });

  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data: { user },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, token } = await loginUser({ email, password });

  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    data: { user },
  });
});

export function logout(req, res) {
  res.clearCookie(AUTH_COOKIE_NAME, getClearAuthCookieOptions());

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
}

export function getMe(req, res) {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
}
