import crypto from "crypto";
import nodemailer from "nodemailer";
import { privateKey } from "../config/privateKeys.js";


const generateSecureOTP = (length = 6) => {
    const digits = '0123456789';
    const bytes = crypto.randomBytes(length);
    return Array.from(bytes).map(b => digits[b % 10]).join('');
};

const transporter = nodemailer.createTransport({
    service: "gmail", // or use "smtp.ethereal.email" for testing
    auth: {
        user: privateKey.SMTP_USER,
        pass: privateKey.SMTP_PASSWORD,
    },
});

const sendEmail = async ({ to, subject, html }) => {

    transporter.sendMail({
        from: {
            name: "Personality Plus",
            address: privateKey.SMTP_USER,
        },
        to,
        subject,
        html,
    });
};


export { generateSecureOTP, sendEmail };