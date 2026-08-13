// backend/routes/milestones.js
const express = require('express');
const router = express.Router();
const { Contract, Milestone } = require('../models');

// Helper to check if deadline is crossed
function isDeadlineCrossed(deadline) {
    if (!deadline) return false;
    const end = new Date(deadline + 'T23:59:59').getTime();
    return Date.now() > end;
}

// GET /api/contracts/:contractId/milestones - List milestones for a contract
router.get('/contracts/:contractId/milestones', async (req, res, next) => {
    try {
        const milestones = await Milestone.findAll({
            where: { contractId: req.params.contractId },
            order: [['index', 'ASC']]
        });
        res.json(milestones);
    } catch (error) {
        next(error);
    }
});

// GET /api/milestones/:id - Get single milestone
router.get('/milestones/:id', async (req, res, next) => {
    try {
        const milestone = await Milestone.findByPk(req.params.id);
        if (!milestone) {
            return res.status(404).json({ error: 'Milestone not found' });
        }
        res.json(milestone);
    } catch (error) {
        next(error);
    }
});

// PUT /api/milestones/:id/submit - Submit milestone work
router.put('/milestones/:id/submit', async (req, res, next) => {
    try {
        const milestone = await Milestone.findByPk(req.params.id);
        if (!milestone) {
            return res.status(404).json({ error: 'Milestone not found' });
        }

        const contract = await Contract.findByPk(milestone.contractId);

        // Check deadline
        if (isDeadlineCrossed(contract.deadline)) {
            return res.status(400).json({ error: 'Deadline has passed. Cannot submit.' });
        }

        await milestone.update({
            status: 'SUBMITTED',
            submissionLink: req.body.submissionLink || '',
            submissionNotes: req.body.submissionNotes || '',
            submittedAt: new Date()
        });

        // Update contract status if this is the first submission
        if (contract.status !== 'SUBMITTED') {
            await contract.update({ status: 'SUBMITTED' });
        }

        res.json(milestone);
    } catch (error) {
        next(error);
    }
});

// PUT /api/milestones/:id/approve - Approve milestone
router.put('/milestones/:id/approve', async (req, res, next) => {
    try {
        const milestone = await Milestone.findByPk(req.params.id);
        if (!milestone) {
            return res.status(404).json({ error: 'Milestone not found' });
        }

        if (milestone.status !== 'SUBMITTED') {
            return res.status(400).json({ error: 'Milestone is not submitted' });
        }

        await milestone.update({
            status: 'APPROVED',
            payoutStatus: 'PAID',
            reviewedAt: new Date(),
            feedback: req.body.feedback || 'Approved'
        });

        // Check if all milestones are paid
        const contract = await Contract.findByPk(milestone.contractId, {
            include: [{ model: Milestone, as: 'milestones' }]
        });

        const allPaid = contract.milestones.every(m => m.payoutStatus === 'PAID');
        if (allPaid) {
            await contract.update({
                status: 'COMPLETED',
                paymentStatus: 'RELEASED',
                reviewAction: 'APPROVED',
                reviewedAt: new Date(),
                receiptType: 'PAID'
            });
        }

        res.json(milestone);
    } catch (error) {
        next(error);
    }
});

// PUT /api/milestones/:id/request-changes - Request changes on milestone
router.put('/milestones/:id/request-changes', async (req, res, next) => {
    try {
        const milestone = await Milestone.findByPk(req.params.id);
        if (!milestone) {
            return res.status(404).json({ error: 'Milestone not found' });
        }

        const contract = await Contract.findByPk(milestone.contractId);

        // If deadline crossed, refund
        if (isDeadlineCrossed(contract.deadline)) {
            await milestone.update({
                status: 'EXPIRED',
                reviewedAt: new Date(),
                feedback: req.body.feedback || 'Deadline crossed. Refunded.'
            });

            await contract.update({
                status: 'EXPIRED',
                paymentStatus: 'REFUNDED',
                reviewAction: 'REQUEST_CHANGES',
                reviewedAt: new Date(),
                receiptType: 'REFUNDED'
            });

            return res.json({
                milestone,
                message: 'Deadline crossed. Refund initiated.',
                refunded: true
            });
        }

        // Before deadline - revision requested
        await milestone.update({
            status: 'REVISION_REQUESTED',
            reviewedAt: new Date(),
            feedback: req.body.feedback || 'Changes requested'
        });

        await contract.update({
            status: 'REVISION_REQUESTED',
            reviewAction: 'REQUEST_CHANGES'
        });

        res.json(milestone);
    } catch (error) {
        next(error);
    }
});

module.exports = router;
