import express from 'express';
const router = express.Router();
import { auth } from '../../middleware/auth.js'
import { refreshToken, updatePassword, login, registerUser, verifyUserOtp, forgotPasswordOtp, googleAuth, resendAccountVerificationOtp } from "../../controller/users/user-controller.js";
import { signupRequestValidation, otpVerificationValidation, loginRequestValidation, validEmail, updatePasswordValidation, } from "../../validations/user-validation.js";
import { validators } from "../../middleware/validators.js";



// Endpoint to trigger email sending
router.post('/register', validators(signupRequestValidation), registerUser);
router.post('/verify', validators(otpVerificationValidation), verifyUserOtp);
router.post('/login', validators(loginRequestValidation), login);
router.get('/refresh-token', refreshToken);
router.post('/forget-password-otp', validators(validEmail), forgotPasswordOtp);
router.post('/update-password', validators(updatePasswordValidation), updatePassword);






router.post('/auth/google/callback', googleAuth)



router.post('/resend-otp', resendAccountVerificationOtp);






export default router;