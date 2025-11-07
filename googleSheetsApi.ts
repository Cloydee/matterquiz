import type { UserInfo, UserAnswers, UserMatchingAnswers, StudentResponse } from './types';

// IMPORTANT: Replace this with the URL you get after deploying the Google Apps Script.
// Fix: Reverted SCRIPT_URL to the placeholder value to fix the unintentional comparison error.
const SCRIPT_URL = 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE';

interface SaveQuizPayload {
    userInfo: UserInfo;
    score: number;
    totalQuestions: number;
    userAnswers: UserAnswers;
    matchingAnswers: UserMatchingAnswers;
}

export const saveQuizResult = async (payload: SaveQuizPayload): Promise<void> => {
    if (SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
        throw new Error("Google Apps Script URL is not configured. Please update it in googleSheetsApi.ts.");
    }
    const response = await fetch(SCRIPT_URL, {
        method: 'POST',
        // Using 'no-cors' is a common workaround for simple Google Apps Script POST requests
        // that don't need to read the response body. This avoids CORS errors.
        mode: 'no-cors', 
        headers: {
            'Content-Type': 'text/plain;charset=utf-8', // Required for no-cors with body
        },
        body: JSON.stringify(payload)
    });

    // With 'no-cors', we can't inspect the response, so we optimistically assume success.
    // The Apps Script itself handles appending the row. Check your sheet for results.
};

interface FetchResponse {
    success: boolean;
    data?: StudentResponse[];
    message?: string;
}

export const getQuizResults = async (): Promise<StudentResponse[]> => {
    if (SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
        console.warn("Google Apps Script URL is not configured. Please update it in googleSheetsApi.ts. Analysis will be empty.");
        return [];
    }

    const response = await fetch(SCRIPT_URL, {
        method: 'GET',
        mode: 'cors',
    });

    if (!response.ok) {
        throw new Error('Failed to fetch quiz results. Network error.');
    }

    const result: FetchResponse = await response.json();
    
    if (!result.success || !result.data) {
        throw new Error(result.message || 'Failed to fetch quiz results from the sheet. Check script permissions and sheet name.');
    }

    return result.data;
};
