/**
 * Karnataka Riders Club - "Website > Publish now" menu for the content Google Sheet.
 *
 * Setup (once):
 *   1. In the sheet: Extensions > Apps Script. Paste this whole file and save.
 *   2. Project Settings (gear icon) > Script Properties > add:
 *        GITHUB_REPO   your-github-name/your-repo
 *        GITHUB_TOKEN  a fine-grained GitHub token for that repo with
 *                      "Contents: Read and write" permission
 *   3. Reload the sheet. A "Website" menu appears; the first click asks for permission.
 *
 * Optional: publish automatically after every Google Form submission:
 *   Apps Script > Triggers (clock icon) > Add Trigger > function "publishAfterFormSubmit",
 *   event source "From spreadsheet", event type "On form submit".
 *
 * Without this script the website still updates by itself every hour.
 */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Website').addItem('Publish now', 'publishWebsite').addToUi();
}

function publishWebsite() {
  var result = triggerDeploy_();
  SpreadsheetApp.getActive().toast(
    result.ok ? 'Publishing started. The website updates in about 2-3 minutes.' : 'Could not start publishing: ' + result.message,
    'Website',
    10
  );
}

function publishAfterFormSubmit() {
  triggerDeploy_();
}

function triggerDeploy_() {
  var props = PropertiesService.getScriptProperties();
  var repo = props.getProperty('GITHUB_REPO');
  var token = props.getProperty('GITHUB_TOKEN');
  if (!repo || !token) return { ok: false, message: 'set GITHUB_REPO and GITHUB_TOKEN in Script Properties.' };
  var response = UrlFetchApp.fetch('https://api.github.com/repos/' + repo + '/dispatches', {
    method: 'post',
    contentType: 'application/json',
    muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' },
    payload: JSON.stringify({ event_type: 'publish-website' })
  });
  var code = response.getResponseCode();
  return code === 204 ? { ok: true } : { ok: false, message: 'GitHub answered ' + code + '. Check the token and repository name.' };
}
