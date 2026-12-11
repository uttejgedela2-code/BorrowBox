const express = require('express');
const controller = require('../controllers/itemController');
const { protect } = require('../middleware/authMiddleware');
const { validateCreateItem, validateUpdateItem } = require('../validators/requestValidators');

const router = express.Router();

router.use(protect); // every item route needs a logged-in user

router.get('/', controller.listItems);
router.get('/mine', controller.listMyItems); // must be declared before '/:id'
router.post('/', validateCreateItem, controller.createItem);
router.get('/:id', controller.getItem);
router.put('/:id', validateUpdateItem, controller.updateItem);
router.delete('/:id', controller.deleteItem);

module.exports = router;
