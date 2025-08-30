import express from 'express';
import usersRoute from './v1/users.route.js';


const router = express.Router();

router.get('/land', async (req, res) => {
  return res
    .status(200)
    .json({ message: "Server is working fine" });
})

router.use('/users', usersRoute);


export default router;
