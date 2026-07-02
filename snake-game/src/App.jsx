import { useEffect, useState, useCallback } from "react";

const BOARD_SIZE = 20;
const SPEED = 120;

export default function App() {
  const [snake, setSnake] = useState([{ x: 10, y: 10 }]);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [direction, setDirection] = useState("RIGHT");
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);

  const generateFood = useCallback((snakeBody) => {
    while (true) {
      const newFood = {
        x: Math.floor(Math.random() * BOARD_SIZE),
        y: Math.floor(Math.random() * BOARD_SIZE),
      };

      const onSnake = snakeBody.some(
        (segment) =>
          segment.x === newFood.x && segment.y === newFood.y
      );

      if (!onSnake) return newFood;
    }
  }, []);

  const moveSnake = useCallback(() => {
    if (gameOver) return;

    setSnake((prevSnake) => {
      const newSnake = [...prevSnake];
      const head = { ...newSnake[0] };

      switch (direction) {
        case "UP":
          head.y -= 1;
          break;
        case "DOWN":
          head.y += 1;
          break;
        case "LEFT":
          head.x -= 1;
          break;
        case "RIGHT":
          head.x += 1;
          break;
        default:
          break;
      }

      // Wall collision
      if (
        head.x < 0 ||
        head.y < 0 ||
        head.x >= BOARD_SIZE ||
        head.y >= BOARD_SIZE
      ) {
        setGameOver(true);
        return prevSnake;
      }

      // Self collision
      for (const segment of newSnake) {
        if (
          segment.x === head.x &&
          segment.y === head.y
        ) {
          setGameOver(true);
          return prevSnake;
        }
      }

      newSnake.unshift(head);

      // Food collision
      if (head.x === food.x && head.y === food.y) {
        setScore((prev) => prev + 1);
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, gameOver, generateFood]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      switch (e.key) {
        case "ArrowUp":
          if (direction !== "DOWN") setDirection("UP");
          break;
        case "ArrowDown":
          if (direction !== "UP") setDirection("DOWN");
          break;
        case "ArrowLeft":
          if (direction !== "RIGHT") setDirection("LEFT");
          break;
        case "ArrowRight":
          if (direction !== "LEFT") setDirection("RIGHT");
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [direction]);

  useEffect(() => {
    const interval = setInterval(moveSnake, SPEED);

    return () => clearInterval(interval);
  }, [moveSnake]);

  function restartGame() {
    setSnake([{ x: 10, y: 10 }]);
    setFood({ x: 5, y: 5 });
    setDirection("RIGHT");
    setGameOver(false);
    setScore(0);
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#111",
        color: "white",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Arial",
      }}
    >
      <h1>🐍 Snake Game</h1>
      <h2>Score: {score}</h2>

      {gameOver && (
        <div style={{ marginBottom: 12 }}>
          <h3>Game Over</h3>
          <button
            onClick={restartGame}
            style={{
              padding: "10px 16px",
              cursor: "pointer",
              borderRadius: 6,
              border: "none",
            }}
          >
            Restart
          </button>
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${BOARD_SIZE}, 20px)`,
          gridTemplateRows: `repeat(${BOARD_SIZE}, 20px)`,
          gap: 1,
          background: "#333",
          padding: 6,
        }}
      >
        {Array.from({
          length: BOARD_SIZE * BOARD_SIZE,
        }).map((_, index) => {
          const x = index % BOARD_SIZE;
          const y = Math.floor(index / BOARD_SIZE);

          const isSnake = snake.some(
            (segment) =>
              segment.x === x && segment.y === y
          );

          const isFood =
            food.x === x && food.y === y;

          return (
            <div
              key={index}
              style={{
                width: 20,
                height: 20,
                background: isSnake
                  ? "#4caf50"
                  : isFood
                  ? "#ff5252"
                  : "#1e1e1e",
              }}
            />
          );
        })}
      </div>

      <p style={{ marginTop: 12 }}>
        Use arrow keys to play
      </p>
    </div>
  );
}
