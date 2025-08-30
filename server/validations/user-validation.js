import Joi from 'joi';

const signupRequestValidation = Joi.object().keys({

    role: Joi.string()
        .required()
        .trim()
        .valid('user', 'admin')
        .messages({
            'any.required': 'Role is required',
            'string.base': 'Role must be a string',
            'any.only': 'Role must be either "user" or "admin"',
        }),

    email: Joi.string()
        .email({ tlds: { allow: false } })
        .required()
        .trim()
        .messages({
            'any.required': 'Email is required',
            'string.base': 'Email must be a string',
            'string.email': 'Email must be a valid email address',
        }),

    password: Joi.string()
        .required()
        .min(8)
        .pattern(new RegExp('^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[!@#\\$%\\^&\\*])'))
        .messages({
            'any.required': 'Password is required',
            'string.base': 'Password must be a string',
            'string.min': 'Password must be at least 8 characters long',
            'string.pattern.base':
                'Password must include at least one uppercase letter, one lowercase letter, one number, and one special character',
        }),
});

const otpVerificationValidation = Joi.object().keys({
    email: Joi.string()
        .email({ tlds: { allow: false } })
        .required()
        .trim()
        .messages({
            'any.required': 'Email is required',
            'string.base': 'Email must be a string',
            'string.email': 'Email must be a valid email address',
        }),

    otp: Joi.string()
        .length(6)
        .pattern(/^\d+$/)
        .required()
        .messages({
            'any.required': 'OTP is required',
            'string.base': 'OTP must be a string',
            'string.length': 'OTP must be exactly 6 digits',
            'string.pattern.base': 'OTP must contain only numeric digits',
        }),
});

const loginRequestValidation = Joi.object().keys({
    email: Joi.string()
        .email({ tlds: { allow: false } })
        .required()
        .trim()
        .messages({
            'any.required': 'Email is required',
            'string.base': 'Email must be a string',
            'string.email': 'Email must be a valid email address',
        }),

    password: Joi.string()
        .required()
        .trim()
        .messages({
            'any.required': 'Password is required',
            'string.base': 'Password must be a string',
        }),


});


const validEmail = Joi.object().keys({
    email: Joi.string()
        .email({ tlds: { allow: false } })
        .required()
        .trim()
        .messages({
            'any.required': 'Email is required',
            'string.base': 'Email must be a string',
            'string.email': 'Email must be a valid email address',
        })
});

const updatePasswordValidation = Joi.object().keys({
    email: Joi.string()
        .email({ tlds: { allow: false } })
        .required()
        .trim()
        .messages({
            'any.required': 'Email is required',
            'string.base': 'Email must be a string',
            'string.email': 'Email must be a valid email address',
        }),

    password: Joi.string()
        .required()
        .min(8)
        .pattern(new RegExp('^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[!@#\\$%\\^&\\*])'))
        .messages({
            'any.required': 'Password is required',
            'string.base': 'Password must be a string',
            'string.min': 'Password must be at least 8 characters long',
            'string.pattern.base':
                'Password must include at least one uppercase letter, one lowercase letter, one number, and one special character',
        }),

    resetPasswordToken: Joi.string()
        .required()
        .trim()
        .messages({
            'any.required': 'Reset password token is required',
            'string.base': 'Reset password token must be a string',
        }),
});

const updateProfileValidation = Joi.object().keys({
    name: Joi.string()
        .trim()
        .messages({
            'any.required': 'Name is required',
            'string.base': 'Name must be a string',
        }),

    address: Joi.string()
        .optional()
        .trim()
        .messages({
            'string.base': 'Address must be a string',
        }),
});



export { signupRequestValidation, otpVerificationValidation, loginRequestValidation, validEmail, updatePasswordValidation, updateProfileValidation };
