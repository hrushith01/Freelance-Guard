// backend/routes/auth.js - EMAIL OTP SYSTEM
const express = require('express');
const router = express.Router();
const { OtpVerification } = require('../models');
const emailService = require('../services/emailService');

// Email service is initialized in server.js

// POST /api/auth/send-otp - Generate and send OTP via email
router.post('/send-otp', async (req, res, next) => {
    try {
        const { email, phone, userId } = req.body;

        if (!email) {
            return res.status(400).json({ error: 'Email is required for OTP verification' });
        }

        const otp = emailService.generateOtp();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        // Store OTP in database
        await OtpVerification.create({
            userId: userId || null,
            email: email,
            phone: phone || null,
            otp,
            verified: false,
            expiresAt,
            purpose: 'contract_sign'
        });

        console.log(`[OTP] Generated OTP: ${otp} for ${email}`);

        // Send OTP via email
        const result = await emailService.sendOTP(email, otp);

        // Build response
        const response = {
            sent: true,
            provider: result.provider,
            message: result.provider === 'gmail'
                ? `OTP sent to ${email}. Check your inbox!`
                : `Demo mode: OTP shown for testing.`
        };

        // Include demo OTP if in demo mode or if email failed
        if (result.demoOtp) {
            response.demoOtp = result.demoOtp;
        }

        res.json(response);
    } catch (error) {
        console.error('[OTP Error]', error);
        next(error);
    }
});

// POST /api/auth/verify-otp - Verify OTP
router.post('/verify-otp', async (req, res, next) => {
    try {
        const { otp, email, phone } = req.body;

        if (!otp) {
            return res.status(400).json({ verified: false, error: 'OTP is required' });
        }

        // Find matching OTP record
        const whereClause = { otp, verified: false };
        if (email) whereClause.email = email;
        if (phone) whereClause.phone = phone;

        let otpRecord = await OtpVerification.findOne({
            where: whereClause,
            order: [['createdAt', 'DESC']]
        });

        // If not found with email/phone, try just by OTP (more lenient for demo)
        if (!otpRecord) {
            otpRecord = await OtpVerification.findOne({
                where: { otp, verified: false },
                order: [['createdAt', 'DESC']]
            });
        }

        if (!otpRecord) {
            return res.status(400).json({ verified: false, error: 'Invalid OTP' });
        }

        // Check expiration
        if (new Date() > otpRecord.expiresAt) {
            return res.status(400).json({ verified: false, error: 'OTP expired' });
        }

        // Mark as verified
        await otpRecord.update({ verified: true });

        console.log(`[OTP] Verified OTP: ${otp} for ${email || 'unknown'}`);
        res.json({ verified: true, message: 'OTP verified successfully' });
    } catch (error) {
        console.error('[OTP Verify Error]', error);
        next(error);
    }
});

// POST /api/auth/resend-otp - Resend OTP
router.post('/resend-otp', async (req, res, next) => {
    try {
        const { email, phone } = req.body;

        if (!email) {
            return res.status(400).json({ error: 'Email is required' });
        }

        // Invalidate previous OTPs
        await OtpVerification.update(
            { verified: true },
            { where: { email: email, verified: false } }
        );

        // Generate new OTP
        const otp = emailService.generateOtp();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        await OtpVerification.create({
            email: email,
            phone: phone || null,
            otp,
            verified: false,
            expiresAt,
            purpose: 'contract_sign'
        });

        console.log(`[OTP] Resent OTP: ${otp} for ${email}`);

        // Send OTP via email
        const result = await emailService.sendOTP(email, otp);

        const response = {
            sent: true,
            message: 'OTP resent successfully'
        };

        if (result.demoOtp) {
            response.demoOtp = result.demoOtp;
        }

        res.json(response);
    } catch (error) {
        next(error);
    }
});

module.exports = router;
