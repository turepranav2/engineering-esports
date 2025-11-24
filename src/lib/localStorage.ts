// LocalStorage utility for managing app data

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  photo: string;
  contact: string;
  email: string;
}

export interface Tournament {
  id: string;
  name: string;
  date: string;
  time: string;
  location: string;
  prizePool: string;
  description: string;
  rules: string;
  poster: string;
  registrationFee: number;
  status: 'upcoming' | 'past';
  registeredTeams: number;
}

export interface TeamRegistration {
  id: string;
  tournamentId: string;
  tournamentName: string;
  teamName: string;
  playerNames: string[];
  contactNumber: string;
  email: string;
  registrationDate: string;
  paymentStatus: 'pending' | 'completed' | 'failed';
  amount: number;
}

const KEYS = {
  TEAM_MEMBERS: 'esports_team_members',
  TOURNAMENTS: 'esports_tournaments',
  REGISTRATIONS: 'esports_registrations',
};

// Initialize with empty data if not exists
const initializeDefaultData = () => {
  if (!localStorage.getItem(KEYS.TEAM_MEMBERS)) {
    localStorage.setItem(KEYS.TEAM_MEMBERS, JSON.stringify([]));
  }

  if (!localStorage.getItem(KEYS.TOURNAMENTS)) {
    localStorage.setItem(KEYS.TOURNAMENTS, JSON.stringify([]));
  }

  if (!localStorage.getItem(KEYS.REGISTRATIONS)) {
    localStorage.setItem(KEYS.REGISTRATIONS, JSON.stringify([]));
  }
};

// Team Members
export const getTeamMembers = (): TeamMember[] => {
  initializeDefaultData();
  const data = localStorage.getItem(KEYS.TEAM_MEMBERS);
  return data ? JSON.parse(data) : [];
};

export const saveTeamMembers = (members: TeamMember[]): void => {
  localStorage.setItem(KEYS.TEAM_MEMBERS, JSON.stringify(members));
};

export const addTeamMember = (member: TeamMember): void => {
  const members = getTeamMembers();
  members.push(member);
  saveTeamMembers(members);
};

export const updateTeamMember = (id: string, updatedMember: Partial<TeamMember>): void => {
  const members = getTeamMembers();
  const index = members.findIndex(m => m.id === id);
  if (index !== -1) {
    members[index] = { ...members[index], ...updatedMember };
    saveTeamMembers(members);
  }
};

export const deleteTeamMember = (id: string): void => {
  const members = getTeamMembers();
  saveTeamMembers(members.filter(m => m.id !== id));
};

// Tournaments
export const getTournaments = (): Tournament[] => {
  initializeDefaultData();
  const data = localStorage.getItem(KEYS.TOURNAMENTS);
  return data ? JSON.parse(data) : [];
};

export const getTournamentById = (id: string): Tournament | null => {
  const tournaments = getTournaments();
  return tournaments.find(t => t.id === id) || null;
};

export const saveTournaments = (tournaments: Tournament[]): void => {
  localStorage.setItem(KEYS.TOURNAMENTS, JSON.stringify(tournaments));
};

export const addTournament = (tournament: Tournament): void => {
  const tournaments = getTournaments();
  tournaments.push(tournament);
  saveTournaments(tournaments);
};

export const updateTournament = (id: string, updatedTournament: Partial<Tournament>): void => {
  const tournaments = getTournaments();
  const index = tournaments.findIndex(t => t.id === id);
  if (index !== -1) {
    tournaments[index] = { ...tournaments[index], ...updatedTournament };
    saveTournaments(tournaments);
  }
};

export const deleteTournament = (id: string): void => {
  const tournaments = getTournaments();
  saveTournaments(tournaments.filter(t => t.id !== id));
};

// Registrations
export const getRegistrations = (): TeamRegistration[] => {
  initializeDefaultData();
  const data = localStorage.getItem(KEYS.REGISTRATIONS);
  return data ? JSON.parse(data) : [];
};

export const saveRegistrations = (registrations: TeamRegistration[]): void => {
  localStorage.setItem(KEYS.REGISTRATIONS, JSON.stringify(registrations));
};

export const addRegistration = (registration: TeamRegistration): void => {
  const registrations = getRegistrations();
  registrations.push(registration);
  saveRegistrations(registrations);
  
  // Update tournament registered teams count
  const tournaments = getTournaments();
  const tournament = tournaments.find(t => t.id === registration.tournamentId);
  if (tournament) {
    tournament.registeredTeams = (tournament.registeredTeams || 0) + 1;
    saveTournaments(tournaments);
  }
};

export const updateRegistration = (id: string, updatedRegistration: Partial<TeamRegistration>): void => {
  const registrations = getRegistrations();
  const index = registrations.findIndex(r => r.id === id);
  if (index !== -1) {
    registrations[index] = { ...registrations[index], ...updatedRegistration };
    saveRegistrations(registrations);
  }
};
