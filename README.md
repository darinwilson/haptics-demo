# Haptics Demo

A demo app showing how haptic feedback changes the feel of common UI
interactions. This was written to accompany the blog post at [TBD]

Search for `HAPTICS:` in the source to find the haptic calls.

A global **Enable Haptics** switch sits at the top of every screen,
so you can flip it mid-interaction and feel the difference immediately.

This demo has three mini apps:

| Screen        | Demonstrates                                         |
| ------------- | ---------------------------------------------------- |
| **Counter**   | Discrete button presses, and milestone feedback      |
| **Todo List** | Adding, completing, and deleting items               |
| **Pong**      | Collisions inside a live animation, on the UI thread |

Built with [Expo](https://expo.dev) SDK 57 and [Pulsar](https://docs.swmansion.com/pulsar/).

## Requirements

- [pnpm](https://pnpm.io) — this project does not use npm or yarn
- Xcode (iOS) and/or Android Studio (Android)
- This app needs a **development build**; it does not run in Expo Go, because it
  uses native modules Expo Go doesn't bundle.

## Get started

```bash
pnpm install
```

It's important to run the app on a physical device to really experience the haptics. Check out the [official Expo docs](https://docs.expo.dev/get-started/set-up-your-environment/?mode=development-build) for more details on how to get the build on your device.

Use these commands to build the native app (which will take awhile the first time you run it):

```bash
pnpm ios            # or: pnpm expo run:ios --device
pnpm android        # or: pnpm expo run:android --device
```

Once the dev build is installed, day-to-day work only needs the dev server:

```bash
pnpm start
```

Open the app on your device and it will connect.
