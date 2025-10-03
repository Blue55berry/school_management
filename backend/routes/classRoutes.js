const express = require('express');
const { getClasses, getSections, getClassAndSection } = require('../controllers/classController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/').get(getClasses);
router.route('/sections').get(getSections);
router.get('/:classId/sections/:sectionId', getClassAndSection);

module.exports = router;
