
export enum UserRole {
  CLIENT = 'client',
  FREELANCER = 'freelancer',
  ADMIN = 'admin'
}

export enum JobStatus {
  OPEN = 'open',
  IN_PROGRESS = 'in-progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export enum BidStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected'
}

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  link?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  rating: number;
  skills: string[];
  bio: string;
  createdAt: string;
  isSuspended?: boolean;
  portfolio?: PortfolioItem[];
}

export interface Job {
  id: string;
  title: string;
  description: string;
  budget: number;
  clientId: string;
  clientName: string;
  status: JobStatus;
  skillsRequired: string[];
  createdAt: string;
  bidsCount: number;
  category: string;
  assignedFreelancerId?: string;
  completionRequested?: boolean; // New: track if freelancer has submitted work
}

export interface Bid {
  id: string;
  jobId: string;
  freelancerId: string;
  freelancerName: string;
  amount: number;
  message: string;
  status: BidStatus;
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  jobId: string;
  jobTitle: string;
  amount: number;
  payerId: string;
  receiverId: string;
  status: 'pending' | 'escrow' | 'released' | 'refunded';
  createdAt: string;
  completedAt?: string;
}

export interface Review {
  id: string;
  jobId: string;
  reviewerId: string;
  reviewerName: string;
  revieweeId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Milestone {
  id: string;
  jobId: string;
  description: string;
  amount: number;
  isCompleted: boolean;
}
