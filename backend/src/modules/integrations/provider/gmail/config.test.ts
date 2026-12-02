import assert from "node:assert/strict";
import test from "node:test";
import { gmailOAuthConfig } from "./config.js";

test("Google connect asks for mail, calendar, docs, drive, and meet", () => {
    assert.deepEqual(gmailOAuthConfig.scopes, [
        "https://www.googleapis.com/auth/gmail.modify",
        "https://www.googleapis.com/auth/calendar.events",
        "https://www.googleapis.com/auth/documents.readonly",
        "https://www.googleapis.com/auth/drive.readonly",
        "https://www.googleapis.com/auth/drive.meet.readonly",
    ]);
});
