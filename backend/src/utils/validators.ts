import { z } from 'zod';

// Tournament validators
export const createTournamentSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  time: z.string().regex(/^\d{2}:\d{2}:\d{2}$/, 'Time must be in HH:MM:SS format'),
  location: z.string().min(1, 'Location is required').max(255),
  prizePool: z.string().min(1, 'Prize pool is required').max(100),
  registrationFee: z.number().positive('Registration fee must be positive'),
  maxTeams: z.number().int().positive().optional().default(64),
  status: z.enum(['Registration Open', 'Coming Soon', 'Completed']).optional().default('Registration Open'),
  posterUrl: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  rules: z.string().optional().nullable(),
  whatsappLink: z.string().url().optional().nullable(),
});

export const updateTournamentSchema = createTournamentSchema.partial();

// Registration validators
export const createRegistrationSchema = z.object({
  tournamentId: z.number().int().positive('Tournament ID is required'),
  teamName: z.string().min(1, 'Team name is required').max(255),
  captainName: z.string().min(1, 'Team leader name is required').max(255),
  captainEmail: z.string().email('Invalid email address').max(255),
  captainPhone: z.string().min(10, 'Contact number is required').max(20),
  // Player 1
  player1Name: z.string().min(1, 'Player 1 name is required').max(255),
  player1Ingame: z.string().min(1, 'Player 1 in-game name is required').max(255),
  player1UID: z.string().min(1, 'Player 1 UID is required').max(50),
  // Player 2
  player2Name: z.string().min(1, 'Player 2 name is required').max(255),
  player2Ingame: z.string().min(1, 'Player 2 in-game name is required').max(255),
  player2UID: z.string().min(1, 'Player 2 UID is required').max(50),
  // Player 3
  player3Name: z.string().min(1, 'Player 3 name is required').max(255),
  player3Ingame: z.string().min(1, 'Player 3 in-game name is required').max(255),
  player3UID: z.string().min(1, 'Player 3 UID is required').max(50),
  // Player 4
  player4Name: z.string().min(1, 'Player 4 name is required').max(255),
  player4Ingame: z.string().min(1, 'Player 4 in-game name is required').max(255),
  player4UID: z.string().min(1, 'Player 4 UID is required').max(50),
  // Substitute (Optional)
  substituteName: z.string().max(255).optional().nullable(),
  substituteIngame: z.string().max(255).optional().nullable(),
  substituteUID: z.string().max(50).optional().nullable(),
  // Legacy fields for backward compatibility
  player1: z.string().max(255).optional().nullable(),
  player2: z.string().max(255).optional().nullable(),
  player3: z.string().max(255).optional().nullable(),
  player4: z.string().max(255).optional().nullable(),
  player5: z.string().max(255).optional().nullable(),
  contactNumber: z.string().min(10, 'Contact number is required').max(20),
  email: z.string().email('Invalid email address').max(255),
  amount: z.number().positive('Amount must be positive'),
  paymentStatus: z.enum(['Pending', 'Paid', 'Failed']).optional().default('Pending'),
  paymentId: z.string().optional().nullable(),
  orderId: z.string().optional().nullable(),
});

export const updateRegistrationSchema = createRegistrationSchema.partial();

// Payment validators
export const createPaymentSchema = z.object({
  orderId: z.string().min(1, 'Order ID is required'),
  amount: z.number().positive('Amount must be positive'),
  teamName: z.string().min(1, 'Team name is required'),
});

export const verifyPaymentSchema = z.object({
  paymentId: z.string().min(1, 'Payment ID is required'),
  orderId: z.string().min(1, 'Order ID is required'),
});

// Admin login validator
export const adminLoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

// Contact message validator
export const contactMessageSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  email: z.string().email('Invalid email address').max(255),
  message: z.string().min(1, 'Message is required'),
});

