import { useRef } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useFrameCallback,
  useSharedValue,
} from 'react-native-reanimated';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const BALL = 16;
const PADDLE_W = 96;
const PADDLE_H = 14;
/** Gap between the paddle and the bottom of the play area. */
const PADDLE_BOTTOM = 24;
/** Ball speed in px per millisecond, so motion is frame-rate independent. */
const SPEED = 0.35;
/** Longest frame delta we will integrate; a stall must not teleport the ball. */
const MAX_DT = 32;
/** Used only if the very first frame reports no delta. */
const FALLBACK_DT = 16;
/** How far the ball is pushed clear of a surface after reflecting. */
const NUDGE = 0.5;

function clamp(value: number, min: number, max: number) {
  'worklet';
  return Math.min(Math.max(value, min), max);
}

/**
 * A fresh downward launch: 30–55 degrees off vertical, random left or right,
 * always at exactly SPEED so the game never speeds up or stalls out.
 */
function launchVelocity() {
  'worklet';
  const angle = ((30 + Math.random() * 25) * Math.PI) / 180;
  const direction = Math.random() < 0.5 ? -1 : 1;
  return {
    vx: direction * Math.sin(angle) * SPEED,
    vy: Math.cos(angle) * SPEED,
  };
}

export default function PongScreen() {
  const theme = useTheme();

  // Play area size, filled in by onLayout. The first layout pass is 0x0, so
  // every worklet guards on these being positive.
  const areaW = useSharedValue(0);
  const areaH = useSharedValue(0);

  // All game state lives on the UI thread. Never mirror it into useState:
  // running the physics on the JS thread would stutter.
  const ballX = useSharedValue(0);
  const ballY = useSharedValue(0);
  const velX = useSharedValue(0);
  const velY = useSharedValue(0);
  const paddleX = useSharedValue(0);
  const panStartX = useSharedValue(0);
  /** True until the ball has been placed for the first time (needs a layout). */
  const awaitingSpawn = useSharedValue(true);

  const paddleCentered = useRef(false);

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    areaW.value = width;
    areaH.value = height;

    const maxPaddleX = Math.max(width - PADDLE_W, 0);
    if (!paddleCentered.current && width > 0) {
      paddleX.value = maxPaddleX / 2;
      paddleCentered.current = true;
    } else {
      // Keep the paddle legal if the area resizes (rotation, split view).
      paddleX.value = Math.min(paddleX.value, maxPaddleX);
    }
  };

  const pan = Gesture.Pan()
    .onBegin(() => {
      'worklet';
      panStartX.value = paddleX.value;
    })
    .onUpdate((event) => {
      'worklet';
      const maxPaddleX = Math.max(areaW.value - PADDLE_W, 0);
      paddleX.value = clamp(panStartX.value + event.translationX, 0, maxPaddleX);
    });

  useFrameCallback((frame) => {
    'worklet';
    const w = areaW.value;
    const h = areaH.value;
    // Nothing to simulate until the play area has been measured.
    if (w <= 0 || h <= 0) return;

    if (awaitingSpawn.value) {
      const launch = launchVelocity();
      ballX.value = (w - BALL) / 2;
      ballY.value = (h - BALL) / 2;
      velX.value = launch.vx;
      velY.value = launch.vy;
      awaitingSpawn.value = false;
      return;
    }

    const dt = Math.min(frame.timeSincePreviousFrame ?? FALLBACK_DT, MAX_DT);

    const prevY = ballY.value;
    let vx = velX.value;
    let vy = velY.value;
    let x = ballX.value + vx * dt;
    let y = prevY + vy * dt;

    // --- Wall bounce -------------------------------------------------------
    // Reflect off left/right/top and clamp back inside, so the ball can never
    // tunnel through a wall or sit inside one vibrating.
    let hitWall = false;
    if (x <= 0) {
      x = 0;
      vx = Math.abs(vx);
      hitWall = true;
    } else if (x >= w - BALL) {
      x = w - BALL;
      vx = -Math.abs(vx);
      hitWall = true;
    }
    if (y <= 0) {
      y = 0;
      vy = Math.abs(vy);
      hitWall = true;
    }
    if (hitWall) {
      // HAPTIC SEAM: wall bounce -> light impact.
      // Runs on the UI thread; cross over with scheduleOnRN(playWallBounce)
      // (react-native-worklets) or runOnJS.
    }

    // --- Paddle hit --------------------------------------------------------
    const paddleTop = h - PADDLE_BOTTOM - PADDLE_H;
    const paddleLeft = paddleX.value;
    // Only while descending, and only on the frame the ball crosses the
    // paddle's top edge — a ball already past it is a miss, not a hit.
    if (
      vy > 0 &&
      prevY + BALL <= paddleTop &&
      y + BALL >= paddleTop &&
      x + BALL >= paddleLeft &&
      x <= paddleLeft + PADDLE_W
    ) {
      // Deflect based on where the ball struck the paddle, keeping |v| = SPEED.
      const offset = clamp((x + BALL / 2 - (paddleLeft + PADDLE_W / 2)) / (PADDLE_W / 2), -1, 1);
      vx = offset * SPEED * 0.8;
      vy = -Math.sqrt(Math.max(SPEED * SPEED - vx * vx, 0));
      // Nudge fully clear so the next frame cannot re-trigger the same hit.
      y = paddleTop - BALL - NUDGE;

      // HAPTIC SEAM: paddle hit -> medium impact.
      // Runs on the UI thread; cross over with scheduleOnRN(playPaddleHit)
      // (react-native-worklets) or runOnJS.
    }

    // --- Miss --------------------------------------------------------------
    if (y > h) {
      const launch = launchVelocity();
      x = (w - BALL) / 2;
      y = (h - BALL) / 2;
      vx = launch.vx;
      vy = launch.vy;

      // HAPTIC SEAM: miss -> error notification.
      // Runs on the UI thread; cross over with scheduleOnRN(playMiss)
      // (react-native-worklets) or runOnJS.
    }

    ballX.value = x;
    ballY.value = y;
    velX.value = vx;
    velY.value = vy;
  });

  const ballStyle = useAnimatedStyle(() => ({
    opacity: awaitingSpawn.value ? 0 : 1,
    transform: [{ translateX: ballX.value }, { translateY: ballY.value }],
  }));

  const paddleStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: paddleX.value }],
  }));

  return (
    <Screen>
      <View style={styles.container}>
        <GestureDetector gesture={pan}>
          <View
            onLayout={onLayout}
            style={[styles.area, { backgroundColor: theme.backgroundElement }]}
          >
            <Animated.View style={[styles.ball, { backgroundColor: theme.text }, ballStyle]} />
            <Animated.View style={[styles.paddle, { backgroundColor: theme.text }, paddleStyle]} />
          </View>
        </GestureDetector>

        <ThemedText type="small" themeColor="textSecondary" style={styles.hint}>
          Drag anywhere to move the paddle.
        </ThemedText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: Spacing.two,
  },
  area: {
    flex: 1,
    borderRadius: Spacing.three,
    overflow: 'hidden',
  },
  ball: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: BALL,
    height: BALL,
    borderRadius: BALL / 2,
  },
  paddle: {
    position: 'absolute',
    left: 0,
    bottom: PADDLE_BOTTOM,
    width: PADDLE_W,
    height: PADDLE_H,
    borderRadius: PADDLE_H / 2,
  },
  hint: {
    textAlign: 'center',
  },
});
