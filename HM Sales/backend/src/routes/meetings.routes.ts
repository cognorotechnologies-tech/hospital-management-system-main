import express from 'express';
import meetingController from '../controllers/meetingController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Meeting CRUD operations
router.get('/', meetingController.getAllMeetings);
router.get('/upcoming', meetingController.getUpcomingMeetings);
router.get('/lead/:leadId', meetingController.getMeetingsByLead);
router.get('/:id', meetingController.getMeetingById);
router.post('/', meetingController.createMeeting);
router.put('/:id', meetingController.updateMeeting);
router.delete('/:id', meetingController.deleteMeeting);

// Meeting actions
router.post('/:id/complete', meetingController.completeMeeting);
router.post('/:id/cancel', meetingController.cancelMeeting);

// Action items
router.post('/:id/action-items', meetingController.addActionItem);
router.put('/action-items/:itemId', meetingController.updateActionItemStatus);

// Attendees
router.post('/:id/attendees', meetingController.addAttendee);

export default router;
