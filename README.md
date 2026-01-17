
# Zoho CRM Data Extractor (Chrome Extension)

## Overview
A Chrome Extension built using Manifest V3 that extracts data from Zoho CRM modules such as:
- Leads
- Contacts
- Accounts
- Deals (with pipelines)
- Tasks

Extracted data is stored locally using `chrome.storage.local` and displayed in the popup dashboard.

---

## Features
- DOM-based data extraction (no API usage)
- Supports multiple Zoho CRM modules
- Local storage with deduplication
- Shadow DOM based extraction status indicator
- Popup dashboard with extract button

---

## Tech Stack
- Chrome Extension (Manifest V3)
- JavaScript
- Chrome Storage API
- Shadow DOM

---

## Folder Structure
