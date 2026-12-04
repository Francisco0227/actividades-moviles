import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../styles/colors";
//import { PanGestureHandler } from 'react-native-gesture-handler';
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import { Coordinate, Direction } from "../types/types";
import { checkEatsFood } from "../utils/checkEatsFood";
import { checkGameOver } from "../utils/checkGameOver";
import { randomFoodPosition } from "../utils/randomFoodPosition";
import Food from "./Food";
import Header from "./Header";
import Snake from "./Snake";

// use iPhone16

const SNAKE_INITIAL_POSITION = [{ x: 5, y: 5 }];
const FOOD_INITIAL_POSITION = { x: 5, y: 20 };
const GAME_BOUNDS = { xMin: 0, xMax: 35, yMin: 0, yMax: 73 };
const MOVE_INTERVAL = 50; // Ever 50ms
const SCORE_INCREMENT = 10;

export default function Game() {
  const [direction, setDirection] = useState<Direction>(Direction.Right);
  const [snake, setSnake] = useState<Coordinate[]>(SNAKE_INITIAL_POSITION);
  const [food, setFood] = useState<Coordinate>(FOOD_INITIAL_POSITION);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [bounds, setBounds] = useState(GAME_BOUNDS);

  useEffect(() => {
    if (!isGameOver) {
      const intervalId = setInterval(() => {
        !isPaused && moveSnake();
      }, MOVE_INTERVAL);
      return () => clearInterval(intervalId);
    }
  }, [snake, isGameOver, isPaused]);

  const moveSnake = () => {
    const snakeHead = snake[0];
    const newHead = { ...snakeHead }; // creating a copy

    // game over?
    if (checkGameOver(snakeHead, bounds)) {
      setIsGameOver((prev) => !prev);
      return;
    }

    switch (direction) {
      case Direction.Up:
        newHead.y -= 1;
        break;
      case Direction.Down:
        newHead.y += 1;
        break;
      case Direction.Left:
        newHead.x -= 1;
        break;
      case Direction.Right:
        newHead.x += 1;
        break;
      default:
        break;
    }

    // if it eats
    // grow snake
    if (checkEatsFood(newHead, food, 2)) {
      setSnake([newHead, ...snake]);
      //get another positions for the food
      setFood(randomFoodPosition(bounds.xMax, bounds.yMax));
      setScore(score + SCORE_INCREMENT);
    } else {
      setSnake([newHead, ...snake.slice(0, -1)]); // add the slice later ...
    }
  };

  const panGesture = usePanGesture({
    onUpdate: (event) => {
      // In v3, translationX and translationY are directly on `event` (not `event.nativeEvent`)
      //console.log(event)
      //console.log(event.nativeEvent)
      //const {translationX, translationY} = event.nativeEvent
      const translationX = event.translationX;
      const translationY = event.translationY;
      //console.log(translationX, translationY)

      if (Math.abs(translationX) > Math.abs(translationY)) {
        if (translationX > 0) {
          setDirection(Direction.Right);
        } else {
          setDirection(Direction.Left);
        }
      } else {
        if (translationY > 0) {
          setDirection(Direction.Down);
        } else {
          setDirection(Direction.Up);
        }
      }
    },
  });

  const pauseGame = () => {
    setIsPaused(!isPaused);
  };

  const reloadGame = () => {
    setSnake(SNAKE_INITIAL_POSITION);
    setFood(FOOD_INITIAL_POSITION);
    setIsGameOver(false);
    setScore(0);
    setDirection(Direction.Right);
    setIsPaused(false);
  };

  return (
    <GestureDetector gesture={panGesture}>
      <SafeAreaView style={styles.container}>
        <Header
          isPaused={isPaused}
          pauseGame={pauseGame}
          reloadGame={reloadGame}
        >
          <Text
            style={{
              fontSize: 22,
              fontWeight: "bold",
              color: Colors.primary,
            }}
          >
            {score}
          </Text>
        </Header>
        <View
          style={styles.boundaries}
          onLayout={(e) => {
            const { width, height } = e.nativeEvent.layout;
            setBounds({
              xMin: 0,
              xMax: Math.floor((width - 24 - 15) / 10),
              yMin: 0,
              yMax: Math.floor((height - 24 - 15) / 10),
            });
          }}
        >
          <Snake snake={snake} />
          <Food x={food.x} y={food.y} />
        </View>
      </SafeAreaView>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  boundaries: {
    flex: 1,
    borderColor: Colors.primary,
    borderWidth: 12,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    backgroundColor: Colors.background,
  },
});
