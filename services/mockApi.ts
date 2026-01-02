
import { User, Job, Bid, Message, Transaction, Review, UserRole, JobStatus, BidStatus, PortfolioItem } from '../types';

// Storage Keys
const STORAGE_KEYS = {
  USERS: 'lh_users',
  JOBS: 'lh_jobs',
  BIDS: 'lh_bids',
  MESSAGES: 'lh_messages',
  TRANS: 'lh_transactions',
  REVIEWS: 'lh_reviews',
  AUTH: 'lh_current_user'
};

const DEFAULT_USERS: (User & { password?: string })[] = [
  { id: 'u1', name: 'John Client', email: 'client@demo.com', password: 'password123', role: UserRole.CLIENT, avatar: 'https://picsum.photos/seed/u1/200', rating: 0, skills: [], bio: 'CEO of TechStart. Always looking for top-tier React developers.', createdAt: new Date().toISOString(), isSuspended: false },
  { id: 'u2', name: 'Alice Freelancer', email: 'dev@demo.com', password: 'password123', role: UserRole.FREELANCER, avatar: 'https://picsum.photos/seed/u2/200', rating: 0, skills: ['React', 'Node.js', 'UI/UX'], bio: 'Full-stack developer with 5 years experience specializing in modern web applications.', createdAt: new Date().toISOString(), portfolio: [
    { id: 'p1', title: 'E-commerce Platform', description: 'A high-performance online store built with React and Node.', imageUrl: 'https://picsum.photos/seed/p1/400/300' },
    { id: 'p2', title: 'Task Manager App', description: 'Productivity tool with real-time collaboration.', imageUrl: 'https://picsum.photos/seed/p2/400/300' }
  ], isSuspended: false },
  { id: 'u3', name: 'Admin Master', email: 'admin@demo.com', password: 'password123', role: UserRole.ADMIN, avatar: 'https://picsum.photos/seed/u3/200', rating: 0, skills: [], bio: 'System Administrator managing the platform integrity.', createdAt: new Date().toISOString(), isSuspended: false }
];

const load = <T,>(key: string, initial: T): T => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : initial;
};

const save = (key: string, data: any) => localStorage.setItem(key, JSON.stringify(data));

let users = load(STORAGE_KEYS.USERS, DEFAULT_USERS);
let jobs = load(STORAGE_KEYS.JOBS, [] as Job[]);
let bids = load(STORAGE_KEYS.BIDS, [] as Bid[]);
let messages = load(STORAGE_KEYS.MESSAGES, [] as Message[]);
let transactions = load(STORAGE_KEYS.TRANS, [] as Transaction[]);
let reviews = load(STORAGE_KEYS.REVIEWS, [] as Review[]);

export const mockApi = {
  // Auth
  getCurrentUser: (): User | null => {
    const authUser = load<User | null>(STORAGE_KEYS.AUTH, null);
    if (!authUser) return null;
    
    // CRITICAL: Always cross-reference session with master users list to detect suspension
    const masterUser = users.find(u => u.id === authUser.id);
    if (!masterUser) return null;
    
    // Return the latest data from master list (including isSuspended status)
    const { password: _, ...userWithoutPassword } = masterUser as any;
    return userWithoutPassword;
  },
  login: (email: string, password?: string): User | null => {
    const user = users.find(u => u.email === email);
    if (user && (user as any).password === password) {
      if (user.isSuspended === true) {
        throw new Error("This account has been suspended for violating platform policies.");
      }
      const { password: _, ...userWithoutPassword } = user as any;
      save(STORAGE_KEYS.AUTH, userWithoutPassword);
      return userWithoutPassword;
    }
    return null;
  },
  logout: () => localStorage.removeItem(STORAGE_KEYS.AUTH),
  register: (name: string, email: string, password: string, role: UserRole): User => {
    if (users.find(u => u.email === email)) throw new Error("Email already exists");
    const newUser = { id: 'u' + Date.now(), name, email, password, role, avatar: `https://picsum.photos/seed/${email}/200`, rating: 0, skills: [], bio: '', createdAt: new Date().toISOString(), portfolio: [], isSuspended: false };
    users.push(newUser);
    save(STORAGE_KEYS.USERS, users);
    const { password: _, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  },

  // Profile Updates
  updateUserProfile: (userId: string, data: Partial<User>): User => {
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) throw new Error("User not found");
    
    users[userIndex] = { ...users[userIndex], ...data };
    save(STORAGE_KEYS.USERS, users);
    
    const currentAuth = load<User | null>(STORAGE_KEYS.AUTH, null);
    if (currentAuth && currentAuth.id === userId) {
      const { password: _, ...updatedAuth } = users[userIndex] as any;
      save(STORAGE_KEYS.AUTH, updatedAuth);
    }
    
    return users[userIndex];
  },

  // Jobs
  getJobs: () => jobs,
  getJob: (id: string) => jobs.find(j => j.id === id),
  createJob: (job: Partial<Job>) => {
    const newJob = { ...job, id: 'j' + Date.now(), createdAt: new Date().toISOString(), bidsCount: 0, status: JobStatus.OPEN } as Job;
    jobs.unshift(newJob);
    save(STORAGE_KEYS.JOBS, jobs);
    return newJob;
  },
  requestJobCompletion: (id: string) => {
    jobs = jobs.map(j => j.id === id ? { ...j, completionRequested: true } : j);
    save(STORAGE_KEYS.JOBS, jobs);
  },
  updateJobStatus: (id: string, status: JobStatus) => {
    jobs = jobs.map(j => j.id === id ? { ...j, status, completionRequested: status === JobStatus.COMPLETED ? false : j.completionRequested } : j);
    if (status === JobStatus.COMPLETED) {
      transactions = transactions.map(t => 
        t.jobId === id ? { ...t, status: 'released', completedAt: new Date().toISOString() } : t
      );
      save(STORAGE_KEYS.TRANS, transactions);
    }
    save(STORAGE_KEYS.JOBS, jobs);
  },

  // Bids
  getBidsForJob: (jobId: string) => bids.filter(b => b.jobId === jobId),
  getBidsForFreelancer: (freelancerId: string) => bids.filter(b => b.freelancerId === freelancerId),
  placeBid: (bid: Partial<Bid>) => {
    const newBid = { ...bid, id: 'b' + Date.now(), createdAt: new Date().toISOString(), status: BidStatus.PENDING } as Bid;
    bids.push(newBid);
    const job = jobs.find(j => j.id === bid.jobId);
    if (job) {
      job.bidsCount = (job.bidsCount || 0) + 1;
      save(STORAGE_KEYS.JOBS, jobs);
    }
    save(STORAGE_KEYS.BIDS, bids);
    return newBid;
  },
  updateBidStatus: (bidId: string, status: BidStatus) => {
    const b = bids.find(x => x.id === bidId);
    if (b) {
      b.status = status;
      if (status === BidStatus.ACCEPTED) {
        const job = jobs.find(j => j.id === b.jobId);
        if (job) {
          job.status = JobStatus.IN_PROGRESS;
          job.assignedFreelancerId = b.freelancerId;
          const newTx: Transaction = {
            id: 'tx' + Date.now(),
            jobId: job.id,
            jobTitle: job.title,
            amount: b.amount,
            payerId: job.clientId,
            receiverId: b.freelancerId,
            status: 'escrow',
            createdAt: new Date().toISOString()
          };
          transactions.push(newTx);
          save(STORAGE_KEYS.TRANS, transactions);
          save(STORAGE_KEYS.JOBS, jobs);
        }
      }
      save(STORAGE_KEYS.BIDS, bids);
    }
  },

  // Chat
  getMessages: (u1: string, u2: string) => messages.filter(m => 
    (m.senderId === u1 && m.receiverId === u2) || (m.senderId === u2 && m.receiverId === u1)
  ),
  sendMessage: (senderId: string, receiverId: string, text: string) => {
    const msg = { id: 'm' + Date.now(), senderId, receiverId, text, createdAt: new Date().toISOString() };
    messages.push(msg);
    save(STORAGE_KEYS.MESSAGES, messages);
    return msg;
  },
  getConversations: (userId: string): User[] => {
    const currentUser = users.find(u => u.id === userId);
    
    // ADMIN SPECIAL PRIVILEGE: Admins can chat with anyone on the platform
    if (currentUser?.role === UserRole.ADMIN) {
      return users.filter(u => u.id !== userId);
    }

    const chattedUserIds = new Set<string>();
    messages.forEach(m => {
      if (m.senderId === userId) chattedUserIds.add(m.receiverId);
      if (m.receiverId === userId) chattedUserIds.add(m.senderId);
    });
    const myBids = bids.filter(b => b.freelancerId === userId);
    myBids.forEach(b => {
      const job = jobs.find(j => j.id === b.jobId);
      if (job) chattedUserIds.add(job.clientId);
    });
    const bidsOnMyJobs = bids.filter(b => {
      const job = jobs.find(j => j.id === b.jobId);
      return job?.clientId === userId;
    });
    bidsOnMyJobs.forEach(b => chattedUserIds.add(b.freelancerId));
    return users.filter(u => chattedUserIds.has(u.id));
  },

  // Stats & Other
  getAllUsers: () => users,
  getAllTransactions: () => transactions,
  getStats: () => ({
    totalJobs: jobs.length,
    totalUsers: users.length,
    activeUsers: users.filter(u => !u.isSuspended).length,
    suspendedUsers: users.filter(u => u.isSuspended).length,
    totalEscrow: transactions.reduce((acc, t) => acc + (t.status === 'escrow' ? t.amount : 0), 0),
    totalVolume: transactions.reduce((acc, t) => acc + t.amount, 0),
    totalCompleted: transactions.filter(t => t.status === 'released').length,
    activeContracts: jobs.filter(j => j.status === JobStatus.IN_PROGRESS).length,
    openJobs: jobs.filter(j => j.status === JobStatus.OPEN).length
  }),
  getReviewForJob: (jobId: string, reviewerId: string) => reviews.find(r => r.jobId === jobId && r.reviewerId === reviewerId),
  getReviewsForUser: (userId: string) => reviews.filter(r => r.revieweeId === userId),
  
  submitReview: (review: Partial<Review>) => {
    const job = jobs.find(j => j.id === review.jobId);
    if (!job) throw new Error("Job not found.");
    if (job.status !== JobStatus.COMPLETED) throw new Error("Reviews can only be submitted for completed jobs.");
    
    const existing = reviews.find(r => r.jobId === review.jobId && r.reviewerId === review.reviewerId);
    if (existing) throw new Error("A review has already been submitted for this project.");

    const newReview = { ...review, id: 'rv' + Date.now(), createdAt: new Date().toISOString() } as Review;
    reviews.push(newReview);
    save(STORAGE_KEYS.REVIEWS, reviews);
    
    // Update reviewee rating average
    const reviewee = users.find(u => u.id === review.revieweeId);
    if (reviewee) {
      const userReviews = reviews.filter(r => r.revieweeId === reviewee.id);
      const totalRating = userReviews.reduce((acc, r) => acc + r.rating, 0);
      const avgRating = totalRating / userReviews.length;
      reviewee.rating = Number(avgRating.toFixed(1));
      save(STORAGE_KEYS.USERS, users);
    }
    
    return newReview;
  },
  suspendUser: (id: string) => {
    users = users.map(u => u.id === id ? { ...u, isSuspended: !u.isSuspended } : u);
    save(STORAGE_KEYS.USERS, users);

    // Update local storage auth user if the suspended user is the one currently logged in
    const currentAuth = load<User | null>(STORAGE_KEYS.AUTH, null);
    if (currentAuth && currentAuth.id === id) {
      const updatedUser = users.find(u => u.id === id);
      if (updatedUser) {
        const { password: _, ...userWithoutPassword } = updatedUser as any;
        save(STORAGE_KEYS.AUTH, userWithoutPassword);
      }
    }
  }
};
