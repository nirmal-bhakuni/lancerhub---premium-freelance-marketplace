
# LancerHub Backend Architecture (Node.js/Express/MongoDB)

This document details the production-ready backend logic required to power the LancerHub platform, specifically focusing on job completion workflows and secure escrow payments.

## 1. Project Lifecycle Endpoints

### Completion & Payments
| Method | Endpoint | Description | Logic Requirements |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/jobs/:id/request-completion` | Freelancer submits work. | Update `completionRequested: true`. Trigger notification to client. |
| `POST` | `/api/jobs/:id/complete` | Client approves deliverables. | **Atomic Transaction**: 1. Set Job `status: completed`. 2. Set Transaction `status: released`. 3. Credit freelancer wallet. |
| `POST` | `/api/jobs/:id/review` | Post-completion feedback. | Save review record. Recalculate and update `reviewee.rating` average. |

### Atomic Completion Logic (Mongoose Session)
```javascript
// controllers/jobController.js
exports.completeJob = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const job = await Job.findById(req.params.id).session(session);
    if (job.clientId.toString() !== req.user.id) throw new Error("Unauthorized");

    // 1. Mark Job Completed
    job.status = 'completed';
    job.completionRequested = false;
    await job.save();

    // 2. Release Escrow Transaction
    const tx = await Transaction.findOne({ jobId: job._id }).session(session);
    tx.status = 'released';
    tx.completedAt = new Date();
    await tx.save();

    // 3. Update Freelancer Balance
    await User.findByIdAndUpdate(job.assignedFreelancerId, {
      $inc: { balance: tx.amount }
    }).session(session);

    await session.commitTransaction();
    res.json({ message: 'Success: Funds released to freelancer.' });
  } catch (err) {
    await session.abortTransaction();
    res.status(500).json({ error: err.message });
  } finally {
    session.endSession();
  }
};
```

## 2. Platform Governance Endpoints

### Admin & Auditing
| Method | Endpoint | Payload | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/stats` | `none` | Returns platform aggregates (total users, active escrow volume). |
| `GET` | `/api/admin/users` | `?role=...&q=...` | Lists all users with role-based filtering and name search. |
| `PATCH` | `/api/admin/users/:id/suspend` | `{ isSuspended: boolean }` | Instantly toggles account access for any non-admin user. |

## 3. Financial Log Schema
```javascript
// models/Transaction.js
const transactionSchema = new mongoose.Schema({
  id: { type: String, unique: true },
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
  payerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  receiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  amount: Number,
  status: { type: String, enum: ['escrow', 'released', 'refunded'], default: 'escrow' },
  auditLog: [{ 
    action: String, 
    timestamp: { type: Date, default: Date.now }, 
    performedBy: String 
  }]
});
```

## 4. Production Security
- **Atomic Operations**: Always use MongoDB sessions for completion logic to ensure either both Job and Transaction update, or neither does.
- **Idempotency**: Implement idempotency keys for payment release to prevent double-charging clients or double-paying freelancers.
- **Webhook Integration**: If using a real provider like Razorpay, handle the `payment.captured` and `transfer.processed` webhooks to update platform state asynchronously.
