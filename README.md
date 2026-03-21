# SafeText: Content Moderation App

SafeText is a simple React Native app built with Expo for basic text content moderation. It allows users to log in, enter text, detect harmful words, mask flagged words, assign a risk level, and review moderation history.


This idea is stupid and complete trash. This is a dumb and ugly message.


## Features

- Simple login screen
- Text moderation input
- Harmful word detection
- Masked moderated output
- Risk levels: Safe, Warning, Harmful
- Category detection
- Custom harmful word support
- Sample test text
- Moderation history
- Logout

## How It Works

1. User logs in with email and password.
2. User enters or pastes text.
3. The app checks the text against a predefined harmful word list.
4. Detected harmful words are masked in the output.
5. The app shows:
   - moderated text
   - detected harmful words
   - categories
   - risk level
6. Each moderation result is stored in history for the current session.

## Risk Levels

- **Safe**: no harmful words detected
- **Warning**: 1 to 2 harmful words detected
- **Harmful**: 3 or more harmful words detected

## Example

**Input**
```text
This comment is stupid and trash.
```
**Output**
```text
This comment is s****d and t***h.
```
**Detected words**
```text
stupid, trash
```
**Risk**
```text
Warning
```
## Project Structure
### Current version:
```
    moderation_app/
    ├── App.js
    ├── app.json
    ├── package.json
    └── assets/
```
## Installation
**Install dependencies:**
```bash
npm install
```
**Start the app:**
```bash
npx expo start
```
## App Preview
<p align="center">
  <img src="assets/app-preview.png" alt="Content Moderation App Screenshot" width="300" />
</p>