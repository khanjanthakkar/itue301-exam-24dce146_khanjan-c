const router = require('express').Router();
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const { bookParcel, myParcels, allParcels, cancelParcel, updateStatus } = require('../controllers/parcelController');

router.use(authGuard); // every parcel route needs a valid token

router.post('/', authorize('customer'), validateParcel, bookParcel);
router.get('/', authorize('agent'), allParcels);
router.get('/my', authorize('customer'), myParcels);
router.patch('/:id/cancel', cancelParcel); // owner check inside controller
router.patch('/:id/status', authorize('agent'), updateStatus);

module.exports = router;
