import { privateKey } from "../../server/config/privateKeys.js";
import jwt from "jsonwebtoken";

import User from "../db/models/user.js";

export const auth = (req, res, next) => {
    const token = req.header('Authorization');
    if (!token) {
        return res.status(401).json({ message: 'Access denied: No token provided' });
    }

    try {
        jwt.verify(token, privateKey.JWT_SECRET_KEY, async (err, decoded) => {
            if (err) {
                return res.status(400).send({ code: 400, message: 'Your session has expired ,please signin again' });
            }
            if (decoded?.id) {
                const userData = await User.findOne({
                    where: { id: decoded?.id },
                    attributes: [
                        'role',
                        'id',
                        'email',
                    ]
                });

                req.user = userData?.dataValues;
                next();
            }

        });

    } catch (error) {
        res.status(400).json(error);
    }
};