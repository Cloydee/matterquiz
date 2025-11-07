# Setting Up Google Sheets as a Backend

Follow these steps to connect your quiz application to a Google Sheet. This will allow you to save student results and perform live item analysis.

## Step 1: Create a Google Sheet

1.  Go to [sheets.google.com](https://sheets.google.com) and create a new blank spreadsheet.
2.  Name your spreadsheet something recognizable, like "Quiz Results".
3.  Set up the header row. In the first row, enter the following column titles exactly as written:
    *   `A1`: `Timestamp`
    *   `B1`: `Name`
    *   `C1`: `Grade`
    *   `D1`: `Section`
    *   `E1`: `Date`
    *   `F1`: `Score`
    *   `G1`: `TotalItems`
    *   `H1`: `MCAnswers` (This will store multiple-choice answers)
    *   `I1`: `MatchingAnswers` (This will store matching-type answers)

## Step 2: Add the Apps Script

1.  In your Google Sheet, go to `Extensions` > `Apps Script`.
2.  A new browser tab will open with the script editor. Delete any existing code in the `Code.gs` file.
3.  Copy the entire code block below and paste it into the script editor.

```javascript
// A simple web app to handle GET and POST requests for a quiz application.

const SHEET_NAME = 'Sheet1'; // Make sure this matches the name of your sheet tab

function doGet(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    if (!sheet) {
      throw new Error(`Sheet "${SHEET_NAME}" not found.`);
    }
    
    // Get all data, excluding the header row
    const dataRange = sheet.getDataRange();
    const values = dataRange.getValues();
    
    if (values.length <= 1) { // Only header row or empty
        return ContentService
            .createTextOutput(JSON.stringify({ success: true, data: [] }))
            .setMimeType(ContentService.MimeType.JSON);
    }

    const headers = values.shift(); // Remove header row

    // Map the row arrays to JSON objects
    const results = values.map((row, index) => {
      const studentResponse = {};
      // Add a simple studentId based on row number
      studentResponse.studentId = index + 1; 
      
      headers.forEach((header, colIndex) => {
        let value = row[colIndex];
        
        // Use lowercase for keys and handle special cases
        const key = header.toLowerCase();

        if (key === 'mcanswers' || key === 'matchinganswers') {
          try {
            // Rename keys to match frontend types
            const newKey = key === 'mcanswers' ? 'answers' : 'matchinganswers';
            studentResponse[newKey] = JSON.parse(value);
          } catch (error) {
            // If parsing fails, assign an empty object
            studentResponse[key === 'mcanswers' ? 'answers' : 'matchinganswers'] = {};
          }
        } else {
          studentResponse[key] = value;
        }
      });
      return studentResponse;
    });

    return ContentService
      .createTextOutput(JSON.stringify({ success: true, data: results }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, message: error.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
     if (!sheet) {
      throw new Error(`Sheet "${SHEET_NAME}" not found.`);
    }

    const body = JSON.parse(e.postData.contents);
    
    // Validate required fields
    if (!body.userInfo || !body.score === undefined || !body.totalQuestions || !body.userAnswers || !body.matchingAnswers) {
        throw new Error("Missing required data in the request body.");
    }

    const { name, grade, section, date } = body.userInfo;
    
    sheet.appendRow([
      new Date(),
      name,
      grade,
      section,
      date,
      body.score,
      body.totalQuestions,
      JSON.stringify(body.userAnswers),
      JSON.stringify(body.matchingAnswers)
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ success: true, message: "Quiz result saved." }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, message: error.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

4.  Save the project (click the floppy disk icon or `Ctrl + S`). Give it a name like "Quiz Backend".

## Step 3: Deploy the Script

1.  At the top right of the script editor, click the blue **Deploy** button and select **New deployment**.
2.  Click the gear icon next to "Select type" and choose **Web app**.
3.  In the configuration settings:
    *   **Description**: `Quiz App Backend`
    *   **Execute as**: `Me`
    *   **Who has access**: `Anyone` (This is important! It allows the web app to receive data. It does NOT make your sheet public).
4.  Click **Deploy**.
5.  **Authorize access**: Google will ask you to authorize the script.
    *   Click **Authorize access**.
    *   Choose your Google account.
    *   You may see a "Google hasn't verified this app" warning. Click **Advanced**, then click **Go to [Your Project Name] (unsafe)**.
    *   Review the permissions and click **Allow**.
6.  **Get the URL**: After deploying, you will get a **Web app URL**. **Copy this URL.** You will need it for the next step.

## Step 4: Update the Frontend Code

1.  Open the file `googleSheetsApi.ts` in your project.
2.  You will see a placeholder variable:
    ```typescript
    const SCRIPT_URL = 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE';
    ```
3.  Replace `YOUR_GOOGLE_APPS_SCRIPT_URL_HERE` with the URL you copied in the previous step.
4.  Save the file.

Your application is now connected to your Google Sheet! New quiz submissions will appear as new rows, and the item analysis will use this live data.
