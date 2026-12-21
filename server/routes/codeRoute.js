const express = require('express');
const router = express.Router();

const JUDGE0_BASE_URL = 'https://judge0-ce.p.rapidapi.com/submissions/batch';
const JUDGE0_HOST = 'judge0-ce.p.rapidapi.com';
const MAX_POLL_ATTEMPTS = 30;
const POLL_INTERVAL_MS = 400;

function encodeBase64(text) {
    return Buffer.from(text || '', 'utf8').toString('base64');
}

function decodeBase64(encoded) {
    return encoded ? Buffer.from(encoded, 'base64').toString('utf8') : '';
}

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildJudge0Headers(apiKey, withJsonContentType = false) {
    const headers = {
        'x-rapidapi-key': apiKey,
        'x-rapidapi-host': JUDGE0_HOST,
    };
    if (withJsonContentType) {
        headers['Content-Type'] = 'application/json';
    }
    return headers;
}

router.post('/run', async (req, res) => {
    const { language_id, code, stdin = '' } = req.body || {};

    if (!language_id || typeof code !== 'string') {
        return res.status(400).json({ status: 'error', error: 'language_id and code are required' });
    }

    const apiKey = process.env.JUDGE0_API_KEY;
    if (!apiKey) {
        return res.status(500).json({ status: 'error', error: 'Judge0 API key is not configured' });
    }

    try {
        const submitResponse = await fetch(`${JUDGE0_BASE_URL}?base64_encoded=true`, {
            method: 'POST',
            headers: buildJudge0Headers(apiKey, true),
            body: JSON.stringify({
                submissions: [
                    {
                        language_id,
                        source_code: encodeBase64(code),
                        stdin: encodeBase64(typeof stdin === 'string' ? stdin : ''),
                    },
                ],
            }),
        });

        if (!submitResponse.ok) {
            const errText = await submitResponse.text();
            return res.status(502).json({
                status: 'error',
                error: errText || 'Failed to submit code to Judge0',
            });
        }

        const submitResult = await submitResponse.json();
        const submissionToken = submitResult?.[0]?.token;
        if (!submissionToken) {
            return res.status(502).json({ status: 'error', error: 'Submission token missing from Judge0 response' });
        }

        let submission = null;
        for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt++) {
            const pollResponse = await fetch(
                `${JUDGE0_BASE_URL}?tokens=${encodeURIComponent(submissionToken)}&base64_encoded=true&fields=*`,
                {
                    method: 'GET',
                    headers: buildJudge0Headers(apiKey),
                }
            );

            if (!pollResponse.ok) {
                const errText = await pollResponse.text();
                return res.status(502).json({
                    status: 'error',
                    error: errText || 'Failed to fetch submission result from Judge0',
                });
            }

            const pollResult = await pollResponse.json();
            submission = pollResult?.submissions?.[0];
            if (!submission) {
                return res.status(502).json({ status: 'error', error: 'Submission data not available' });
            }

            // Judge0 status_id 1 = In Queue, 2 = Processing
            if (submission.status_id !== 1 && submission.status_id !== 2) {
                break;
            }

            await sleep(POLL_INTERVAL_MS);
        }

        if (!submission || submission.status_id === 1 || submission.status_id === 2) {
            return res.status(504).json({ status: 'error', error: 'Execution timed out' });
        }

        const stdout = decodeBase64(submission.stdout);
        const compileOutput = decodeBase64(submission.compile_output);
        const stderr = decodeBase64(submission.stderr);
        const message = decodeBase64(submission.message);

        const outputParts = [stdout, compileOutput, stderr, message].filter(Boolean);
        const output = outputParts.join('\n') || submission.status?.description || '';

        return res.json({
            status: 'ok',
            output,
            stdout,
            compile_output: compileOutput,
            stderr,
            statusDescription: submission.status?.description || '',
        });
    } catch (error) {
        console.error('Judge0 execution error:', error);
        return res.status(500).json({ status: 'error', error: 'Server Error' });
    }
});

module.exports = router;
