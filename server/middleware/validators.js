export const validators = (payload) =>
    async (req, res, next) => {
        const { value,error } = payload.validate(req.body, { allowUnknown: false });
        if (error) {
            const errorMessage = {
                "message": error.message.replace(/"/g, ''),
                "code": 400
            };
            return res.status(400).json({ error: errorMessage.message });
        }
        req.body = value;
        next();
    };