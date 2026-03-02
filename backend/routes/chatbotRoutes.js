const express = require('express');
const router = express.Router();
const chatbotController = require('../controllers/chatbotController');

router.post('/query', chatbotController.handleChatQuery);

module.exports = router;