const rateLimit = require('express-rate-limit');
const validator = require('validator');
const xss = require('xss');

// Rate limiting for chat endpoints
const chatRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: {
        success: false,
        message: 'Too many chat requests from this IP, please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// Rate limiting for sending messages
const messageRateLimit = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 30, // Limit each IP to 30 messages per minute
    message: {
        success: false,
        message: 'Too many messages sent, please slow down.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// Sanitize message content
function sanitizeMessage(req, res, next) {
    if (req.body.content) {
        // Remove any HTML tags and sanitize content
        req.body.content = xss(req.body.content, {
            whiteList: {}, // No HTML tags allowed
            stripIgnoreTag: true,
            stripIgnoreTagBody: ['script']
        });
        
        // Trim and validate length
        req.body.content = req.body.content.trim();
        
        if (req.body.content.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Message content cannot be empty'
            });
        }
        
        if (req.body.content.length > 2000) {
            return res.status(400).json({
                success: false,
                message: 'Message content too long (max 2000 characters)'
            });
        }
    }
    
    next();
}

// Validate conversation access
function validateConversationAccess(req, res, next) {
    const { conversationId } = req.params;
    
    if (!conversationId || !validator.isMongoId(conversationId)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid conversation ID'
        });
    }
    
    next();
}

// Validate message data
function validateMessageData(req, res, next) {
    const { content, ciphertext, iv } = req.body;
    
    // Either content or ciphertext must be provided
    if (!content && !ciphertext) {
        return res.status(400).json({
            success: false,
            message: 'Message content or encrypted content is required'
        });
    }
    
    // If encrypted, both ciphertext and iv must be provided
    if (ciphertext && !iv) {
        return res.status(400).json({
            success: false,
            message: 'IV is required for encrypted messages'
        });
    }
    
    // Validate base64 format for encrypted data
    if (ciphertext && !validator.isBase64(ciphertext)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid ciphertext format'
        });
    }
    
    if (iv && !validator.isBase64(iv)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid IV format'
        });
    }
    
    next();
}

// Prevent spam and abuse
function preventSpam(req, res, next) {
    const { content } = req.body;
    
    if (content) {
        // Check for repeated characters (spam detection)
        const repeatedChars = /(.)\1{10,}/g;
        if (repeatedChars.test(content)) {
            return res.status(400).json({
                success: false,
                message: 'Message appears to be spam'
            });
        }
        
        // Check for excessive caps (shouting)
        const capsRatio = (content.match(/[A-Z]/g) || []).length / content.length;
        if (content.length > 20 && capsRatio > 0.7) {
            return res.status(400).json({
                success: false,
                message: 'Please avoid excessive use of capital letters'
            });
        }
    }
    
    next();
}

// Content filtering (basic profanity filter)
function filterContent(req, res, next) {
    const { content } = req.body;
    
    if (content) {
        // More targeted filtering - only block actual inappropriate content
        // Using word boundaries to avoid blocking legitimate messages
        const profanityList = [
            // Add actual profanity here if needed
            // Removed overly broad terms like 'spam', 'scam', 'fake'
        ];
        const lowerContent = content.toLowerCase();
        
        // Only filter if list is not empty
        if (profanityList.length > 0) {
            const containsProfanity = profanityList.some(word => {
                const regex = new RegExp(`\\b${word}\\b`, 'i');
                return regex.test(lowerContent);
            });
            
            if (containsProfanity) {
                return res.status(400).json({
                    success: false,
                    message: 'Message contains inappropriate content'
                });
            }
        }
    }
    
    next();
}

// Security headers for chat endpoints
function setChatSecurityHeaders(req, res, next) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
}

module.exports = {
    chatRateLimit,
    messageRateLimit,
    sanitizeMessage,
    validateConversationAccess,
    validateMessageData,
    preventSpam,
    filterContent,
    setChatSecurityHeaders
};
