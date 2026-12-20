TRAX QUALITY HUB - MAIN WEBSITE

Files:
- index.html: main page
- style.css: design and responsive layout
- script.js: website interactions, sign-in user prototype, and document uploads
- assets/leadership-portrait.jpg: sample leadership photo

How to run:
1. Extract the ZIP file.
2. Open the folder in Visual Studio Code.
3. Run index.html with the Live Server extension.

Sign in User:
- The Sign in User button opens the prototype login form.
- Enter an email and a password of at least 6 characters to try it.
- After signing in, users can upload PDF, DOC, or DOCX files up to 2 MB.
- Documents appear in the Quality Documents section.

IMPORTANT:
This login does not use server authentication. Files and metadata are stored in browser Local Storage, so they are only visible in the browser/device that uploaded them. For a real company website used by many users, integrate Google Apps Script with Google Drive/Sheets or a backend/database, authentication, and upload permission validation. Do not use this prototype for confidential or production documents.
