# Audu Native

A simple and modern digital voice recorder built using React Native, Expo and TypeScript.

## Overview

Audu Native allows users to record, play, manage and share voice notes. Recordings are stored locally on the device, providing offline access and persistent storage.

## Screenshots

|                         Home Screen                         |                      Recording Screen                       |
| :---------------------------------------------------------: | :---------------------------------------------------------: |
|    <img src="/src/screenshots/home.jpeg" width="220" />     |  <img src="/src/screenshots/recording.jpeg" width="220" />  |
|                       Playback Screen                       |                      Rename Recording                       |
|  <img src="/src/screenshots/playback.jpeg" width="220" />   | <img src="/src/screenshots/renameModal.jpeg" width="220" /> |
|                         Voice Notes                         |                       Help & Support                        |
| <img src="/src/screenshots/voice-notes.jpeg" width="220" /> |    <img src="/src/screenshots/help.jpeg" width="220" />     |

## Features

- Record, pause and resume audio recordings.
- Live audio waveform visualization.
- Play recordings with adjustable playback speed.
- Search and manage voice notes.
- Rename and delete recordings.
- Automatically generate recording names.
- Share audio files with other applications.
- Persistent local storage.
- Offline functionality.
- Help & Support and feedback functionality.

## Technology Stack

- React Native
- Expo SDK 58
- TypeScript
- Expo Router
- Expo Audio
- Expo FileSystem
- Expo Sharing
- AsyncStorage
- Zod
- Lucide React Native

## Getting Started

### Download APK

Install Notify on your Android device using the APK from the Expo build page:

[Google Drive](https://drive.google.com/file/d/1cEsqk5b7EmsVC8kBfjfIonZXkU74rvY5/view?usp=sharing)

Open the link, download the APK and install it on your Android device.

Note: Android may request permission to install an application from outside the Google Play Store.

### Prerequisites

Ensure you have the following installed:

- [Node.js](https://nodejs.org/)
- [Git](https://git-scm.com/)
- npm (included with Node.js)
- [Expo Go](https://expo.dev/go) or an Android development environment

### 1. Clone the Repository

```bash
git clone https://github.com/surprise2024-cpu/audu-native.git
```

### 2. Navigate to the Project Directory

```bash
cd audu-native
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npx expo start
```

### 5. Run the Application

- Scan the QR code using Expo Go, where supported by the installed SDK.
- Press `a` to open the application in an available Android development environment.

For a direct Android development launch:

```bash
npm run android
```

## Available Scripts

| Command             | Description                       |
| ------------------- | --------------------------------- |
| `npm start`         | Start the Expo development server |
| `npm run android`   | Run the Android development build |
| `npm run ios`       | Run the iOS development build     |
| `npm run web`       | Run the web version               |
| `npm run lint`      | Run Expo lint                     |
| `npm run typecheck` | Run TypeScript checks             |

## Project Structure

```text
audu-native/
    assets/
    src/
        app/
        components/
        constants/
        data/
        hooks/
        schemas/
        services/
        styles/
        types/
        utils/
    .gitignore
    app.json
    eas.json
    package.json
    tsconfig.json
```

## Testing

The project was verified using:

```bash
npm run typecheck
npx expo lint
npx expo-doctor
```

Expo Doctor: 20/20 checks passed.

## Building for Android

To create an installable Android preview build using EAS:

```bash
eas build --platform android --profile preview
```

## Author

Suprise Nkosi

GitHub: [surprise2024-cpu](https://github.com/surprise2024-cpu)
