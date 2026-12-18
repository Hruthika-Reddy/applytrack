const router = require('express').Router();
const ctrl = require('../controllers/applicationController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { idRule, createRules, updateRules, listRules } = require('../validators');

// Every route below requires a logged-in user.
router.use(protect);

router.get('/', listRules, validate, ctrl.list);
router.get('/stats', ctrl.stats); // must come before '/:id'
router.post('/', createRules, validate, ctrl.create);
router.get('/:id', idRule, validate, ctrl.getOne);
router.put('/:id', idRule, updateRules, validate, ctrl.update);
router.delete('/:id', idRule, validate, ctrl.remove);

module.exports = router;
