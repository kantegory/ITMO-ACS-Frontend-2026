module.exports = function (req, res, next) {
    const path = req.path.toLowerCase();

    if (path !== '/bookings' && path !== '/bookings/') {
        return next();
    }

    if (!req.claims) {
        return res.sendStatus(401);
    }

    const userId = Number(req.claims.sub);

    if (req.method === 'GET') {
        const bookings = req.app.db.get('bookings').filter({ userId }).value();
        return res.json(bookings);
    }

    if (req.method === 'POST') {
        req.body.userId = userId;
    }

    next();
};