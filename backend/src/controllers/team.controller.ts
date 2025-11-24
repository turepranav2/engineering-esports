import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { AppError, ApiResponse } from '../middleware/error.middleware';
import { z } from 'zod';

const teamMemberSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  role: z.string().min(1, 'Role is required').max(255),
  email: z.string().email('Invalid email address').max(255),
  contact: z.string().max(20).optional().nullable(),
  photoUrl: z.string().optional().nullable(),
});

export const getAllTeamMembers = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const members = await prisma.teamMember.findMany({
      orderBy: { createdAt: 'desc' },
    });

    const response: ApiResponse = {
      success: true,
      data: members,
      message: 'Team members retrieved successfully',
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const getTeamMemberById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      throw new AppError(400, 'Invalid team member ID');
    }

    const member = await prisma.teamMember.findUnique({
      where: { id },
    });

    if (!member) {
      throw new AppError(404, 'Team member not found');
    }

    const response: ApiResponse = {
      success: true,
      data: member,
      message: 'Team member retrieved successfully',
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const createTeamMember = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = teamMemberSchema.parse(req.body);

    const member = await prisma.teamMember.create({
      data: {
        name: validatedData.name,
        role: validatedData.role,
        email: validatedData.email,
        contact: validatedData.contact || null,
        photoUrl: validatedData.photoUrl || null,
      },
    });

    const response: ApiResponse = {
      success: true,
      data: member,
      message: 'Team member created successfully',
    };
    res.status(201).json(response);
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new AppError(400, error.errors[0].message));
    } else if ((error as any).code === 'P2002') {
      next(new AppError(409, 'Email already exists'));
    } else {
      next(error);
    }
  }
};

export const updateTeamMember = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      throw new AppError(400, 'Invalid team member ID');
    }

    const validatedData = teamMemberSchema.partial().parse(req.body);

    const member = await prisma.teamMember.update({
      where: { id },
      data: validatedData,
    });

    const response: ApiResponse = {
      success: true,
      data: member,
      message: 'Team member updated successfully',
    };
    res.json(response);
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new AppError(400, error.errors[0].message));
    } else if ((error as any).code === 'P2025') {
      next(new AppError(404, 'Team member not found'));
    } else {
      next(error);
    }
  }
};

export const deleteTeamMember = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      throw new AppError(400, 'Invalid team member ID');
    }

    await prisma.teamMember.delete({
      where: { id },
    });

    const response: ApiResponse = {
      success: true,
      message: 'Team member deleted successfully',
    };
    res.json(response);
  } catch (error) {
    if ((error as any).code === 'P2025') {
      next(new AppError(404, 'Team member not found'));
    } else {
      next(error);
    }
  }
};

