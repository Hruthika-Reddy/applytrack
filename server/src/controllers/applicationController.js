const Application = require('../models/Application');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const SORTS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  applied: { appliedDate: -1 },
  company: { company: 1 },
};

// Escape user input before putting it in a RegExp, so "C++" or "(" don't break the query.
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Fields a client is allowed to set. Anything else (e.g. "user") is ignored.
const EDITABLE = ['company', 'role', 'status', 'location', 'jobLink', 'appliedDate', 'followUpDate', 'notes'];
function pickEditable(body) {
  return EDITABLE.reduce((acc, key) => {
    if (body[key] !== undefined) acc[key] = body[key];
    return acc;
  }, {});
}

// Every lookup is scoped to the logged-in user, so one user can never
// read or change another user's applications.
async function findOwned(id, userId) {
  const app = await Application.findOne({ _id: id, user: userId });
  if (!app) throw new ApiError(404, 'Application not found');
  return app;
}

// GET /api/applications?status=&search=&sort=&page=&limit=
const list = asyncHandler(async (req, res) => {
  const { status, search, sort = 'newest' } = req.query;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);

  const filter = { user: req.user._id };
  if (status) filter.status = status;
  if (search) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ company: rx }, { role: rx }, { location: rx }];
  }

  const [items, total] = await Promise.all([
    Application.find(filter)
      .sort(SORTS[sort] || SORTS.newest)
      .skip((page - 1) * limit)
      .limit(limit),
    Application.countDocuments(filter),
  ]);

  res.json({ items, total, page, pages: Math.max(Math.ceil(total / limit), 1) });
});

// GET /api/applications/stats
const stats = asyncHandler(async (req, res) => {
  const grouped = await Application.aggregate([
    { $match: { user: req.user._id } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const byStatus = { Wishlist: 0, Applied: 0, Interview: 0, Offer: 0, Rejected: 0 };
  grouped.forEach((g) => {
    byStatus[g._id] = g.count;
  });
  const total = Object.values(byStatus).reduce((a, b) => a + b, 0);

  const now = new Date();
  const dueFollowUps = await Application.countDocuments({
    user: req.user._id,
    followUpDate: { $lte: now },
    status: { $in: ['Applied', 'Interview'] },
  });

  res.json({ total, byStatus, dueFollowUps });
});

// GET /api/applications/:id
const getOne = asyncHandler(async (req, res) => {
  res.json(await findOwned(req.params.id, req.user._id));
});

// POST /api/applications
const create = asyncHandler(async (req, res) => {
  const app = await Application.create({ ...pickEditable(req.body), user: req.user._id });
  res.status(201).json(app);
});

// PUT /api/applications/:id
const update = asyncHandler(async (req, res) => {
  const app = await findOwned(req.params.id, req.user._id);
  Object.assign(app, pickEditable(req.body));
  await app.save(); // save() runs schema validators (enum, maxlength)
  res.json(app);
});

// DELETE /api/applications/:id
const remove = asyncHandler(async (req, res) => {
  const app = await findOwned(req.params.id, req.user._id);
  await app.deleteOne();
  res.json({ message: 'Application deleted', id: app._id });
});

module.exports = { list, stats, getOne, create, update, remove };
