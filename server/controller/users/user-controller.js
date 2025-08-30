import User from "../../db/models/user.js";
import UserOtp from "../../db/models/otp.js";
import jwt from "jsonwebtoken";
import { privateKey } from "../../config/privateKeys.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { generateSecureOTP, sendEmail } from "../../helper/common.js";
import { Op } from "sequelize";
import sequelize from "../../db/index.js";


const registerUser = async (req, res) => {
  try {
    if (!req.body.email) {
      return res.status(404).json({ message: "Email is required" });
    }
    const findUserExist = await User.findOne({
      where: { email: req.body.email.toLowerCase(), googleId: "" },
    });
    if (findUserExist) {
      return res
        .status(404)
        .json({ code: 404, message: "User already exists please use different email" });
    }
    const userData = {
      email: req.body.email.toLowerCase(),
      password: req.body.password,
      role: req.body.role,
    };
    const user = await User.create(userData);

    if (!user) {
      res.status(500).json({ message: "Error creating user" });
    }
    const generateOtp = generateSecureOTP();

    // Store OTP in DB (15 mins expiry)
    const otp = await UserOtp.create({
      userId: user?.dataValues?.id,
      otp: generateOtp,
      type: 0,
    });

    if (!otp) {
      res.status(500).json({ message: "Error creating otp" });
    }
    // Send OTP email
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verify Your Account</title>
</head>
<body style="font-family: Arial, sans-serif; background-color: #f4f7fb; margin: 0; padding: 0;">
  <div style="max-width: 600px; margin: 40px auto; background-color: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 0 8px rgba(0, 0, 0, 0.05);">

    <h2 style="text-align: center; color: #1e3a8a;">Welcome to Personality Plus!</h2>

    <p style="font-size: 16px; color: #333;">Hi ${req.body.email},</p>

    <p style="font-size: 16px; color: #333;">
      Thanks for signing up for <strong>Personality Plus</strong> – the smart platform to create professional, standout video resumes.  
      Here is your OTP: <strong>${otp?.dataValues?.otp}</strong> to verify your account.
    </p>

    <p style="font-size: 14px; color: #555;">
      This OTP is valid for 15 minutes.<br />
      If you didn’t create an account on Personality Plus, please ignore this email.
    </p>

    <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">

    <p style="font-size: 13px; color: #999; text-align: center;">
      © ${new Date().getFullYear()} Personality Plus. All rights reserved.
    </p>

  </div>
</body>
</html>`;



    await sendEmail({
      to: user.email,
      subject: "Confirm Your Personality Plus Account",
      html,
    });

    res.status(201).json({ message: "User created successfully!", data: user?.dataValues });
  } catch (error) {
    console.error("Error adding support:", error);
    res.status(500).json({ message: "Error creating user", error });
  }
};

const verifyUserOtp = async (req, res) => {
  try {
    const { otp, email } = req.body;

    if (!email && !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const user = await User.findOne({
      where: { email: req.body.email.toLowerCase(), isDeleted: 0 },
    });
    

    if (!user) {
      return res.status(400).json({ message: `Unable to find the user associated with the email ${email}` });
    }

    const record = await UserOtp.findOne({
      where: {
        userId: user?.id,
        otp,
        verified: false,
        expiresAt: {
          [Op.gt]: new Date(),
        },
      },
    });

    if (!record) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }
    // if(user.isVerified===1){
    //   return res.status(400).json({message: "User already verified"})
    // }
    // Mark OTP as verified
    record.verified = true;
    await record.save();

    if (record.type === 0) {
      user.isVerified = 1
      await user.save();
    }

    res.status(200).json({ message: "OTP verified successfully" });
  } catch (err) {
    console.error("OTP Verification Error:", err);
    res.status(500).json({ message: "Error While verifying OTP" });
  }
};

const login = async (req, res) => {
  try {
    let { email, password } = req.body;
    email = email.toLowerCase();

    const user = await User.findOne({ where: { email, isDeleted: 0 } });

    if (!user) {
      return res
        .status(400)
        .json({ error: "You’re not Registered yet. Kindly Signup First!" });
    }
    if (user?.isVerified !== 1) {
      return res.status(400).json({ message: "Please verify your Account, it's not verified yet.", data: user });
    }
    const isValid = await user?.validPassword(password);

    if (!isValid) {
      return res
        .status(400)
        .json({ error: "The Password you are trying to login, is invalid." });
    }

    const token = jwt.sign(
      {
        role: user.role,
        id: user.id,
      },
      privateKey.JWT_SECRET_KEY,
      { expiresIn: "24h" }
    );

    const refreshToken = jwt.sign(
      {
        role: user.role,
        id: user.id,
      },
      privateKey.JWT_SECRET_KEY,
      {
        expiresIn: "30d",
      }
    );
    user.refreshToken = await bcrypt.hash(refreshToken, 10);
    user.lastLogin = new Date();
    await user.save();

    const {
      password: _,
      resetPasswordToken,
      resetPasswordExpires,
      ...sanitizedUser
    } = user.get({ plain: true });
    res
      .status(200)
      .json({
        message: "User Loggedin successfully!",
        data: sanitizedUser,
        token,
        refreshToken,
      });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(400).json({ error: error.message });
  }
};


const googleAuth = async (req, res) => {
  const { accessToken } = req.body;
  try {
    const response = await fetch(
      `https://www.googleapis.com/oauth2/v3/userinfo?access_token=${accessToken}`
    );
    const payload = await response.json();
    const { sub, email } = payload;
    let user = await User.findOne({ where: { googleId: sub } });

    if (!user) {
      user = await User.create({
        googleId: sub,
        email,
      });
    }
    const userId = user.dataValues.id;
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, {
      expiresIn: "24h",
    });

    res.json({ token, user });
  } catch (error) {
    console.error("Error during Google authentication:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};


const refreshToken = async (req, res) => {
  try {
    const token = req.headers.authorization;
    if (!token) {
      return res.status(401).json({ error: "Refresh token is required." });
    }

    // Decode the refresh token to get the user ID
    let decodedToken;
    try {
      decodedToken = jwt.verify(token, privateKey.JWT_SECRET_KEY);
    } catch (error) {
      console.log("error", error);
      return res.status(403).json({ error: "Invalid refresh token." });
    }

    // Find the user by ID
    const user = await User.findOne({
      where: {
        id: decodedToken.id,
        isDeleted: 0,
      },
    });
    if (!user) {
      return res.status(403).json({ error: "Invalid refresh token." });
    }

    // Verify the provided refresh token with the stored hashed refresh token
    const isTokenValid = await bcrypt.compare(token, user.refreshToken);

    if (!isTokenValid) {
      return res.status(403).json({ error: "Invalid refresh token." });
    }

    // Generate a new access token
    const newAccessToken = jwt.sign(
      {
        role: user.role,
        id: user.id,
      },
      privateKey.JWT_SECRET_KEY,
      { expiresIn: "24h" } // Access token expiration time
    );
    res.status(200).json({ accessToken: newAccessToken });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const forgotPasswordOtp = async (req, res) => {
  try {
    if (!req.body.email) {
      return res.status(404).json({ message: "Email is required" });
    }
    const user = await User.findOne({
      where: { email: req.body.email.toLowerCase(), isDeleted: 0, isVerified: 1 },
    });
    if (!user) {
      return res
        .status(404)
        .json({ code: 404, message: `Unable to find the user associated with the email ${req.body.email}` });
    }

    const generateOtp = generateSecureOTP();

    // Store OTP in DB (15 mins expiry)
    const otp = await UserOtp.create({
      userId: user?.dataValues?.id,
      otp: generateOtp,
      type: 1,
    });

    if (!otp) {
      res.status(500).json({ message: "Error creating otp" });
    }

    const resetPasswordToken = jwt.sign(
      {
        role: user.role,
        id: user.id,
      },
      privateKey.JWT_SECRET_KEY,
      { expiresIn: "5m" }
    );

    user.resetPasswordToken = await bcrypt.hash(resetPasswordToken, 10);
    user.resetPasswordExpires = new Date(Date.now() + 5 * 60 * 1000) // 5 minutes from now
    await user.save();


    // Send OTP email
    const html = `<!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
      <title>Password Reset Request</title>
    </head>
    <body style="font-family: Arial, sans-serif; background-color: #f4f7fb; margin: 0; padding: 0;">
      <div style="max-width: 600px; margin: 40px auto; background-color: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 0 8px rgba(0, 0, 0, 0.05);">
    
        <h2 style="text-align: center; color: #1e3a8a;">Reset Your Personality Plus Password</h2>
    
        <p style="font-size: 16px; color: #333;">Hi ${req.body.email},</p>
    
        <p style="font-size: 16px; color: #333;">
          We received a request to reset your password for your <strong>Personality Plus</strong> account.<br />
          Please use the OTP below to reset your password:
        </p>
    
        <p style="font-size: 20px; color: #1e3a8a; font-weight: bold; text-align: center; letter-spacing: 2px;">
          ${otp?.dataValues?.otp}
        </p>
    
        <p style="font-size: 14px; color: #555;">
          This OTP is valid for 15 minutes.<br />
          If you didn’t request a password reset, you can safely ignore this email.
        </p>
    
        <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;" />
    
        <p style="font-size: 13px; color: #999; text-align: center;">
          © ${new Date().getFullYear()} Personality Plus. All rights reserved.
        </p>
    
      </div>
    </body>
    </html>`;


    await sendEmail({
      to: user.email,
      subject: "Reset Your Personality Plus Password",
      html,
    });

    res.status(201).json({ data: { resetPasswordToken, userId: user.id }, message: "Otp sent over the email successfully!" });
  } catch (error) {
    console.error("Error adding support:", error);
    res.status(500).json({ message: "Error creating user", error });
  }
};

const updatePassword = async (req, res) => {
  try {
    let { email, password, resetPasswordToken } = req.body;
    email = email.toLowerCase();
    const user = await User.findOne({
      where: {
        email, isDeleted: 0, isVerified: 1, resetPasswordExpires: {
          [Op.gt]: new Date(),
        },
      }
    });

    if (!user) {
      return res
        .status(404)
        .json({ message: `Unable to find the user associated with the email ${email} or Password reset session has expired.` });
    }

    const isTokenValid = await bcrypt.compare(resetPasswordToken, user.resetPasswordToken);
    if (!isTokenValid) {
      return res
        .status(400)
        .json({ error: "Password reset token is invalid or has expired." });
    }

    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.status(200).json({ message: "Password reset successfully!" });
  } catch (error) {
    console.log(error.error.details)
    res.status(500).json({ error: error.message });
  }
};


const resendAccountVerificationOtp = async (req, res) => {
  try {

    const { email, type, userId } = req.body

    const user = await User.findOne({ where: { email, isDeleted: 0 } });

    if (!user) {
      return res
        .status(400)
        .json({ error: "No Account Found associated with this email!" });
    }

    const generateOtp = generateSecureOTP();

    // Store OTP in DB (15 mins expiry)
    const otp = await UserOtp.create({
      userId,
      otp: generateOtp,
      type
    });

    if (!otp) {
      res.status(500).json({ message: "Error creating otp" });
    }

    let otpMessage;
    if (type === 0) {
      otpMessage = 'You requested a new OTP to verify your account.'
    } else if (type === 1) {
      otpMessage = 'You requested a new OTP to Update your account Password.'
    }

    // Resend OTP email
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Resend OTP - Verify Your Account</title>
</head>
<body style="font-family: Arial, sans-serif; background-color: #f0f7f4; margin: 0; padding: 0;">
  <div style="max-width: 600px; margin: 40px auto; background-color: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 0 8px rgba(0, 0, 0, 0.05);">

    <h2 style="text-align: center; color: #2e7d32;">Personality Plus – OTP Resent</h2>

    <p style="font-size: 16px; color: #333;">Hi ${email},</p>

    <p style="font-size: 16px; color: #333;">
      ${otpMessage}  
      Here is your new OTP: <strong>${otp?.dataValues?.otp}</strong>
    </p>

    <p style="font-size: 14px; color: #555;">
      This OTP is valid for 15 minutes.<br />
      If you did not request this, please ignore this email.
    </p>

    <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">

    <p style="font-size: 13px; color: #999; text-align: center;">
      © ${new Date().getFullYear()} Personality Plus. All rights reserved.
    </p>

  </div>
</body>
</html>`;


    await sendEmail({
      to: email,
      subject: "Confirm Your Personality Plus Account",
      html,
    });

    res.status(201).json({ message: "Otp sent successfully!" });
  } catch (error) {
    console.error("Error adding support:", error);
    res.status(500).json({ message: "Error creating otp", error });
  }
};

export {
  refreshToken,
  registerUser,
  login,
  updatePassword,
  verifyUserOtp,
  forgotPasswordOtp,
  googleAuth,
  resendAccountVerificationOtp
};
