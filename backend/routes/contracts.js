// backend/routes/contracts.js
const express = require('express');
const router = express.Router();
const { Contract, Milestone, User } = require('../models');

// Generate contract text (matches frontend api.js logic)
function generateContractText(payload, milestones) {
    const milestoneLines = milestones
        .map((m) => `• ${m.title} — ₹${m.amount}`)
        .join('\n');

    return `
FREELANCEGUARD AGREEMENT

Client: ${payload.clientName} (${payload.clientEmail}) | Phone: ${payload.clientPhone}
Freelancer: ${payload.freelancerName} (${payload.freelancerEmail}) | Phone: ${payload.freelancerPhone}

Project Title: ${payload.title}
Scope: ${payload.scope}

Deliverables:
${payload.deliverables}

Deadline: ${payload.deadline}
Revisions Allowed: ${payload.revisionCount}

IP Ownership:
${payload.ipOwnership}

Payment:
Total Amount: ₹${payload.totalAmount}
Escrow: Client locks payment upfront.
Release: Only approved milestones are paid.

Milestones:
${milestoneLines}

Consent:
Clickwrap "I Agree" + OTP verification (audit stored).

Strict Rule:
If deadline is crossed, remaining unpaid milestones expire (no extension).
`.trim();
}

function generateKeyClauses() {
    return [
        "Escrow holds funds; freelancer gets paid only when client approves milestones.",
        "Work is split into 5 milestones; each approved milestone pays immediately.",
        "If client stops later, freelancer still keeps already-paid milestones.",
        "Strict deadline: unpaid milestones expire after deadline. No extension.",
        "Consent uses I Agree + OTP for both parties."
    ];
}

// Split total amount into 5 milestones
function splitInto5(total) {
    const t = Number(total || 0);
    const per = Math.floor(t / 5);
    const rem = t - per * 5;
    return Array.from({ length: 5 }).map((_, i) => ({
        index: i + 1,
        title: `Milestone ${i + 1}`,
        description: `Part ${i + 1} delivery`,
        amount: per + (i === 4 ? rem : 0),
        status: 'PENDING',
        submissionLink: '',
        submissionNotes: '',
        submittedAt: null,
        reviewedAt: null,
        payoutStatus: 'UNPAID',
        feedback: ''
    }));
}

// GET /api/contracts - List all contracts
router.get('/', async (req, res, next) => {
    try {
        const contracts = await Contract.findAll({
            include: [{ model: Milestone, as: 'milestones' }],
            order: [['updatedAt', 'DESC']]
        });
        res.json(contracts);
    } catch (error) {
        next(error);
    }
});

// DELETE /api/contracts - Delete ALL contracts (for testing/reset)
router.delete('/', async (req, res, next) => {
    try {
        await Milestone.destroy({ where: {} });
        await Contract.destroy({ where: {} });
        res.json({ message: 'All contracts and milestones deleted', success: true });
    } catch (error) {
        next(error);
    }
});

// GET /api/contracts/:id - Get single contract
router.get('/:id', async (req, res, next) => {
    try {
        const contract = await Contract.findByPk(req.params.id, {
            include: [{ model: Milestone, as: 'milestones' }]
        });
        if (!contract) {
            return res.status(404).json({ error: 'Contract not found' });
        }
        res.json(contract);
    } catch (error) {
        next(error);
    }
});

// POST /api/contracts - Create new contract
router.post('/', async (req, res, next) => {
    try {
        const payload = req.body;

        // Generate milestones
        const milestonesData = payload.milestones || splitInto5(payload.totalAmount);

        // Generate contract text
        const contractText = generateContractText(payload, milestonesData);
        const keyClauses = generateKeyClauses();

        // Create contract
        const contract = await Contract.create({
            title: payload.title,
            scope: payload.scope,
            deliverables: payload.deliverables,
            deadline: payload.deadline,
            totalAmount: payload.totalAmount || 0,
            revisionCount: payload.revisionCount || 2,
            ipOwnership: payload.ipOwnership || 'Client owns IP after full payment',
            clientName: payload.clientName,
            clientEmail: payload.clientEmail,
            clientPhone: payload.clientPhone,
            freelancerName: payload.freelancerName,
            freelancerEmail: payload.freelancerEmail,
            freelancerPhone: payload.freelancerPhone,
            contractText,
            keyClauses,
            status: 'DRAFT',
            paymentStatus: 'NONE',
            clientAccepted: false,
            freelancerAccepted: false
        });

        // Create milestones
        const milestones = await Promise.all(
            milestonesData.map((m) =>
                Milestone.create({
                    contractId: contract.id,
                    index: m.index,
                    title: m.title,
                    description: m.description,
                    amount: m.amount,
                    status: m.status || 'PENDING',
                    payoutStatus: m.payoutStatus || 'UNPAID'
                })
            )
        );

        // Return contract with milestones
        const result = await Contract.findByPk(contract.id, {
            include: [{ model: Milestone, as: 'milestones' }]
        });

        res.status(201).json({
            ...result.toJSON(),
            contractText,
            keyClauses
        });
    } catch (error) {
        next(error);
    }
});

// PUT /api/contracts/:id - Update contract
router.put('/:id', async (req, res, next) => {
    try {
        const contract = await Contract.findByPk(req.params.id);
        if (!contract) {
            return res.status(404).json({ error: 'Contract not found' });
        }

        await contract.update(req.body);

        const result = await Contract.findByPk(req.params.id, {
            include: [{ model: Milestone, as: 'milestones' }]
        });
        res.json(result);
    } catch (error) {
        next(error);
    }
});

// PUT /api/contracts/:id/sign - Sign contract (client or freelancer)
router.put('/:id/sign', async (req, res, next) => {
    try {
        const { role } = req.body; // 'client' or 'freelancer'
        const contract = await Contract.findByPk(req.params.id);

        if (!contract) {
            return res.status(404).json({ error: 'Contract not found' });
        }

        if (role === 'client') {
            await contract.update({ clientAccepted: true });
        } else if (role === 'freelancer') {
            await contract.update({ freelancerAccepted: true });
        }

        // Check if both signed
        const updated = await Contract.findByPk(req.params.id);
        if (updated.clientAccepted && updated.freelancerAccepted) {
            await updated.update({ status: 'SIGNED' });
        }

        const result = await Contract.findByPk(req.params.id, {
            include: [{ model: Milestone, as: 'milestones' }]
        });
        res.json(result);
    } catch (error) {
        next(error);
    }
});

// POST /api/contracts/:id/lock-payment - Lock escrow payment
router.post('/:id/lock-payment', async (req, res, next) => {
    try {
        const contract = await Contract.findByPk(req.params.id);
        if (!contract) {
            return res.status(404).json({ error: 'Contract not found' });
        }

        const paymentRef = 'PAY_' + Math.random().toString(36).slice(2, 10).toUpperCase();

        await contract.update({
            paymentStatus: 'LOCKED',
            paymentRef,
            status: 'LOCKED'
        });

        res.json({
            paymentRef,
            status: 'LOCKED',
            contract: await Contract.findByPk(req.params.id, {
                include: [{ model: Milestone, as: 'milestones' }]
            })
        });
    } catch (error) {
        next(error);
    }
});

// POST /api/contracts/:id/release-payment - Release payment
router.post('/:id/release-payment', async (req, res, next) => {
    try {
        const contract = await Contract.findByPk(req.params.id);
        if (!contract) {
            return res.status(404).json({ error: 'Contract not found' });
        }

        await contract.update({
            paymentStatus: 'RELEASED',
            status: 'COMPLETED',
            reviewAction: 'APPROVED',
            reviewedAt: new Date(),
            receiptType: 'PAID'
        });

        res.json({
            status: 'RELEASED',
            contract: await Contract.findByPk(req.params.id, {
                include: [{ model: Milestone, as: 'milestones' }]
            })
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
