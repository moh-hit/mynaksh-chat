# Mynaksh Chat

A chat interface built with Expo and React Native.

## Running the app

```bash
# install deps
yarn install

# start expo
yarn start
```

Then scan the QR code with Expo Go or press `i` for iOS simulator / `a` for Android emulator.

---

## Technical notes

### Reanimated 3

Used for all the smooth animations - swipe-to-reply transitions, reaction badge pop-ins (`ZoomIn` entering animation), and the interpolated reply icon that fades in as you swipe. Everything runs on the UI thread using `useSharedValue` and `useAnimatedStyle` so the main thread stays free.

### Gestures

Using `react-native-gesture-handler` with the newer Gesture API. Messages have a `Pan` gesture for swipe-to-reply and a `LongPress` for reactions - combined with `Gesture.Race()` so they dont fight each other. The pan is directional (users swipe left, others swipe right).

### State management

Went with Zustand. Simple, no boilerplate, works great with React Native. The chat store handles messages, reactions, replies, and session state all in one place. Doesnt persist data, so all messages are lost when the app is closed or refreshed in dev mode.
