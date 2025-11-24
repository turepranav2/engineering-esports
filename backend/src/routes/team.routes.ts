import { Router } from 'express';
import {
  getAllTeamMembers,
  getTeamMemberById,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
} from '../controllers/team.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Public route - get all team members (for About page)
router.get('/', getAllTeamMembers);

// Protected routes (require authentication)
router.get('/:id', authenticate, getTeamMemberById);
router.post('/', authenticate, createTeamMember);
router.put('/:id', authenticate, updateTeamMember);
router.delete('/:id', authenticate, deleteTeamMember);

export default router;

