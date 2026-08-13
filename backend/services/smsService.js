// backend/services/smsService.js
// SMS service for MSG91

/**
 * Generate a 6-digit OTP
 */
function generateOtp() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Format phone number for MSG91 (requires country code without +)
 */
function formatPhoneForMSG91(phone) {
    let formatted = phone.replace(/\s+/g, '').replace(/^0+/, '').replace('+', '');
    // Default to India (+91) if no country code detected
    if (formatted.length === 10) {
        formatted = '91' + formatted;
    }
    return formatted;
}

/**
 * Send OTP via MSG91 using their HTTP API
 * API Docs: https://docs.msg91.com/reference/send-otp-message
 */
async function sendViaMSG91(phone, otp) {
    const authKey = process.env.MSG91_AUTH_KEY;

    if (!authKey) {
        throw new Error('MSG91_AUTH_KEY is not configured');
    }

    const formattedPhone = formatPhoneForMSG91(phone);

    console.log(`\n[MSG91] ==========================================`);
    console.log(`[MSG91] Sending OTP to: ${formattedPhone}`);
    console.log(`[MSG91] OTP: ${otp}`);
    console.log(`[MSG91] Auth Key: ${authKey.substring(0, 10)}...`);

    // Using MSG91 OTP API - simple GET request
    const url = `https://api.msg91.com/api/v5/otp?template_id=global&mobile=${formattedPhone}&authkey=${authKey}&otp=${otp}`;

    console.log(`[MSG91] API URL: ${url.replace(authKey, '***')}`);

    try {
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'accept': 'application/json'
            }
        });

        const responseText = await response.text();
        console.log(`[MSG91] Raw Response: ${responseText}`);

        let data;
        try {
            data = JSON.parse(responseText);
        } catch {
            console.error('[MSG91] Failed to parse response');
            throw new Error('Invalid response from MSG91: ' + responseText);
        }

        console.log(`[MSG91] Parsed Response:`, JSON.stringify(data, null, 2));

        if (data.type === 'success') {
            console.log(`[MSG91] ✓ OTP sent successfully!`);
            console.log(`[MSG91] ==========================================\n`);
            return { success: true, provider: 'msg91' };
        } else {
            console.error(`[MSG91] ✗ Error: ${data.message || data.msg || JSON.stringify(data)}`);
            throw new Error(data.message || data.msg || 'MSG91 API error');
        }
    } catch (error) {
        console.error(`[MSG91] ✗ Exception: ${error.message}`);
        console.log(`[MSG91] ==========================================\n`);
        throw error;
    }
}

/**
 * Demo mode - just logs the OTP
 */
function sendViaDemo(phone, otp) {
    console.log(`\n[DEMO MODE] ==========================================`);
    console.log(`[DEMO MODE] OTP for ${phone}: ${otp}`);
    console.log(`[DEMO MODE] ==========================================\n`);
    return { success: true, provider: 'demo', demoOtp: otp };
}

/**
 * Main function to send OTP
 */
async function sendOTP(phone, otp = null) {
    const provider = process.env.SMS_PROVIDER || 'demo';
    const otpCode = otp || generateOtp();

    console.log(`\n[SMS Service] Provider: ${provider}`);
    console.log(`[SMS Service] Phone: ${phone}`);
    console.log(`[SMS Service] OTP: ${otpCode}`);

    if (provider === 'msg91') {
        try {
            const result = await sendViaMSG91(phone, otpCode);
            return result;
        } catch (error) {
            console.error(`[SMS Service] MSG91 failed: ${error.message}`);
            console.log(`[SMS Service] Falling back to demo mode...`);
            const demoResult = sendViaDemo(phone, otpCode);
            demoResult.error = error.message;
            demoResult.fallback = true;
            return demoResult;
        }
    } else {
        return sendViaDemo(phone, otpCode);
    }
}

module.exports = {
    generateOtp,
    sendOTP,
    formatPhoneForMSG91
};
