const express = require('express');
const app = express();

app.get('/api/analytics/surveys/:surveyId/insights', async (req, res) => {
    try {
        console.log('=== INSIGHTS ENDPOINT HIT ===');
        console.log('Survey ID:', req.params.surveyId);

        // Just return empty array to test
        res.json([]);
    } catch (error) {
        console.error('ERROR:', error);
        res.status(500).json({ error: error.message });
    }
});

app.listen(5001, () => console.log('Test server on :5001'));
