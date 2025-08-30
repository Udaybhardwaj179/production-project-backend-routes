import { privateKey } from "../../server/config/privateKeys.js";
import jwt from "jsonwebtoken";
import User from "../db/models/user.js";

export const verifyAdmin = (req, res, next) => {
    const token = req.header("Authorization");
    if (!token) {
        return res.status(401).json({ message: "Access denied: No token provided" });
    }

    jwt.verify(token, privateKey.JWT_SECRET_KEY, async (err, decoded) => {
        if (err) {
            return res.status(400).json({
                code: 400,
                message: "Your session has expired, please sign in again",
            });
        }

        if (!decoded?.id) {
            return res.status(400).json({ message: "Invalid token" });
        }

        try {
            const userData = await User.findOne({
                where: { id: decoded.id },
                attributes: ["role", "id", "email", "name"],
            });

            if (!userData) {
                return res.status(404).json({ message: "User not found" });
            }

            if (userData.role !== "admin") {
                return res.status(403).json({ message: "Access denied: Admins only" });
            }

            req.user = userData.dataValues;
            next();
        } catch (error) {
            res.status(500).json({ message: "Server error", error });
        }
    });
};
