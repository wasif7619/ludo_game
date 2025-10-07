import React, { useState, useEffect } from "react";

const LudoGame = () => {
  // Player setup
  const [players, setPlayers] = useState([
    { name: "Red Player", color: "red", active: true },
    { name: "Green Player", color: "green", active: true },
    { name: "Yellow Player", color: "yellow", active: true },
    { name: "Blue Player", color: "blue", active: true }
  ]);

  // Game state
  const [diceValue, setDiceValue] = useState(0);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [rolled, setRolled] = useState(false);
  const [isRolling, setIsRolling] = useState(false);
  const [winner, setWinner] = useState(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [validMoves, setValidMoves] = useState([]);
  const [consecutiveSixes, setConsecutiveSixes] = useState(0);
  const [gameMessage, setGameMessage] = useState("");

  // Initialize game pieces - 4 pieces per player
  const [gamePieces, setGamePieces] = useState(
    Array(4).fill().map((_, playerIndex) => 
      Array(4).fill().map((_, pieceIndex) => ({
        player: playerIndex,
        position: -1, // -1 means in home base
        completed: false,
        id: pieceIndex,
        isMoving: false
      }))
    )
  );

  // Board configuration
  const BOARD_SIZE = 52;
  const HOME_POSITIONS = { red: 0, green: 13, yellow: 26, blue: 39 };
  const SAFE_POSITIONS = [0, 8, 13, 21, 26, 34, 39, 47]; // Starting positions + middle positions
  const HOME_COLUMN_START = { red: 1, green: 14, yellow: 27, blue: 40 };

  // Get color for display
  const getPlayerColor = (color) => {
    const colors = {
      red: '#e74c3c',
      green: '#27ae60', 
      yellow: '#f1c40f',
      blue: '#3498db'
    };
    return colors[color] || '#333';
  };

  // Check if a move is valid
  const isValidMove = (playerIndex, pieceId, diceRoll) => {
    const piece = gamePieces[playerIndex][pieceId];
    const playerColors = ['red', 'green', 'yellow', 'blue'];
    const playerColor = playerColors[playerIndex];
    
    // If piece is completed, can't move
    if (piece.completed) {
      return false;
    }

    // If piece is in base, need a 6 to start
    if (piece.position === -1) {
      return diceRoll === 6;
    }
    
    // Calculate steps from home
    const homePos = HOME_POSITIONS[playerColor];
    let stepsFromHome;
    
    if (piece.position >= homePos) {
      stepsFromHome = piece.position - homePos;
    } else {
      stepsFromHome = (BOARD_SIZE - homePos) + piece.position;
    }
    
    const newStepsFromHome = stepsFromHome + diceRoll;
    
    // Check if piece would overshoot home column (max 56 steps)
    if (newStepsFromHome > 56) {
      return false;
    }
    
    // Check if landing exactly on home (position 57 = completed)
    if (newStepsFromHome === 56) {
      return true; // Can complete
    }
    
    return true;
  };

  // Get next position for a piece
  const getNextPosition = (currentPos, playerIndex, steps) => {
    const playerColors = ['red', 'green', 'yellow', 'blue'];
    const playerColor = playerColors[playerIndex];
    const homePos = HOME_POSITIONS[playerColor];
    
    if (currentPos === -1) {
      return homePos; // Moving from base to start
    }
    
    // Calculate current steps from home
    let stepsFromHome;
    if (currentPos >= homePos) {
      stepsFromHome = currentPos - homePos;
    } else {
      stepsFromHome = (BOARD_SIZE - homePos) + currentPos;
    }
    
    const newStepsFromHome = stepsFromHome + steps;
    
    // If entering home column (after completing one full round)
    if (newStepsFromHome > 50 && newStepsFromHome <= 56) {
      return -2; // Special value for home column positions
    }
    
    // If piece reaches home (completes)
    if (newStepsFromHome === 56) {
      return -3; // Special value for completed
    }
    
    // Normal board movement
    const newPos = (homePos + newStepsFromHome) % BOARD_SIZE;
    return newPos;
  };

  // Roll the dice with animation
  const rollDice = () => {
    if (rolled || winner || isRolling) return;
    
    setIsRolling(true);
    setGameMessage("");
    
    // Animate dice roll
    let rollCount = 0;
    const rollAnimation = setInterval(() => {
      setDiceValue(Math.floor(Math.random() * 6) + 1);
      rollCount++;
      
      if (rollCount >= 15) {
        clearInterval(rollAnimation);
        const finalRoll = Math.floor(Math.random() * 6) + 1;
        setDiceValue(finalRoll);
        setRolled(true);
        setIsRolling(false);
        
        // Handle consecutive sixes
        if (finalRoll === 6) {
          setConsecutiveSixes(prev => prev + 1);
        } else {
          setConsecutiveSixes(0);
        }
        
        // If 3 consecutive sixes, lose turn
        if (consecutiveSixes >= 2 && finalRoll === 6) {
          setGameMessage("Three sixes! Turn skipped!");
          setConsecutiveSixes(0);
          setTimeout(() => {
            nextTurn();
          }, 2000);
          return;
        }
        
        // Find valid moves
        const currentPlayerPieces = gamePieces[currentPlayer];
        const validMovePieces = currentPlayerPieces.map((piece, index) => 
          isValidMove(currentPlayer, index, finalRoll) ? index : -1
        ).filter(index => index !== -1);
        
        setValidMoves(validMovePieces);
        
        // If no valid moves, automatically pass turn
        if (validMovePieces.length === 0) {
          setGameMessage("No valid moves available!");
          setTimeout(() => {
            if (finalRoll !== 6) {
              nextTurn();
            } else {
              // Even with a 6, if no moves available, end turn
              nextTurn();
            }
          }, 2000);
        }
      }
    }, 100);
  };

  // Move a game piece with animation
  const movePiece = (playerIndex, pieceId) => {
    if (winner || !rolled || playerIndex !== currentPlayer || isRolling) return;
    
    const piece = gamePieces[playerIndex][pieceId];
    
    if (!isValidMove(playerIndex, pieceId, diceValue)) return;
    
    // Clear valid moves highlight
    setValidMoves([]);
    
    const newPieces = [...gamePieces];
    newPieces[playerIndex][pieceId].isMoving = true;
    setGamePieces(newPieces);
    
    // Animate piece movement
    setTimeout(() => {
      const updatedPieces = [...newPieces];
      let captured = false;
      
      // If piece is in base and rolled a 6, move to start
      if (piece.position === -1 && diceValue === 6) {
        const playerColors = ['red', 'green', 'yellow', 'blue'];
        const playerColor = playerColors[playerIndex];
        const startPos = HOME_POSITIONS[playerColor];
        updatedPieces[playerIndex][pieceId].position = startPos;
        
        // Check for captures at start position
        captured = checkForCaptures(playerIndex, startPos, updatedPieces);
      } 
      // If piece is already on the board
      else if (piece.position !== -1) {
        const newPos = getNextPosition(piece.position, playerIndex, diceValue);
        
        // Check if piece completes the journey
        if (newPos === -3) {
          updatedPieces[playerIndex][pieceId].completed = true;
          updatedPieces[playerIndex][pieceId].position = -1; // Remove from board
          setGameMessage("Piece reached home!");
          
          // Check if player has won
          if (updatedPieces[playerIndex].every(p => p.completed)) {
            setWinner(playerIndex);
            return;
          }
        } else if (newPos === -2) {
          // Piece is in home column - handle separately
          const playerColors = ['red', 'green', 'yellow', 'blue'];
          const playerColor = playerColors[playerIndex];
          const homePos = HOME_POSITIONS[playerColor];
          
          let stepsFromHome;
          if (piece.position >= homePos) {
            stepsFromHome = piece.position - homePos;
          } else {
            stepsFromHome = (BOARD_SIZE - homePos) + piece.position;
          }
          
          const newStepsFromHome = stepsFromHome + diceValue;
          
          // Set position to indicate home column (using negative values)
          updatedPieces[playerIndex][pieceId].position = -(newStepsFromHome - 50); // -1 to -6 for home column
        } else {
          updatedPieces[playerIndex][pieceId].position = newPos;
          
          // Check for captures (only on regular board, not in safe positions)
          if (!SAFE_POSITIONS.includes(newPos)) {
            captured = checkForCaptures(playerIndex, newPos, updatedPieces);
          }
        }
      }
      
      updatedPieces[playerIndex][pieceId].isMoving = false;
      setGamePieces(updatedPieces);
      
      // Show capture message
      if (captured) {
        setGameMessage("Piece captured! You get another turn!");
      }
      
      // Determine next turn
      if (diceValue === 6 || captured) {
        // Player gets another turn for rolling a 6 or capturing
        setRolled(false);
        setDiceValue(0);
        if (!captured && diceValue === 6) {
          setGameMessage("You rolled a 6! Roll again!");
        }
      } else {
        // Reset consecutive sixes counter when turn ends
        setConsecutiveSixes(0);
        setTimeout(nextTurn, 1000);
      }
    }, 800);
  };

  // Check for captures and return true if any piece was captured
  const checkForCaptures = (playerIndex, newPos, pieces) => {
    let captured = false;
    
    for (let i = 0; i < pieces.length; i++) {
      if (i === playerIndex || !players[i].active) continue;
      
      for (let j = 0; j < pieces[i].length; j++) {
        const otherPiece = pieces[i][j];
        if (otherPiece.position === newPos && otherPiece.position !== -1 && !otherPiece.completed) {
          // Capture this piece (send it back to base)
          pieces[i][j].position = -1;
          captured = true;
        }
      }
    }
    
    return captured;
  };

  // Move to next player's turn
  const nextTurn = () => {
    if (winner) return;
    
    // Find next active player
    let nextPlayer = (currentPlayer + 1) % 4;
    while (!players[nextPlayer].active && nextPlayer !== currentPlayer) {
      nextPlayer = (nextPlayer + 1) % 4;
    }
    
    setCurrentPlayer(nextPlayer);
    setRolled(false);
    setDiceValue(0);
    setValidMoves([]);
    setGameMessage("");
  };

  // Toggle player active status
  const togglePlayer = (index) => {
    if (gameStarted) return;
    
    const newPlayers = [...players];
    newPlayers[index].active = !newPlayers[index].active;
    
    // Ensure at least 2 players are active
    const activeCount = newPlayers.filter(p => p.active).length;
    if (activeCount < 2) {
      newPlayers[index].active = true; // Revert change
    }
    
    setPlayers(newPlayers);
  };

  // Start the game
  const startGame = () => {
    setGameStarted(true);
    // Find first active player
    let firstPlayer = 0;
    while (!players[firstPlayer].active) {
      firstPlayer++;
    }
    setCurrentPlayer(firstPlayer);
    setGameMessage(`${players[firstPlayer].name}'s turn to roll!`);
  };

  // Reset the game
  const resetGame = () => {
    setGamePieces(
      Array(4).fill().map((_, playerIndex) => 
        Array(4).fill().map((_, pieceIndex) => ({
          player: playerIndex,
          position: -1,
          completed: false,
          id: pieceIndex,
          isMoving: false
        }))
      )
    );
    setCurrentPlayer(0);
    setDiceValue(0);
    setRolled(false);
    setIsRolling(false);
    setWinner(null);
    setGameStarted(false);
    setValidMoves([]);
    setConsecutiveSixes(0);
    setGameMessage("");
  };

  // Get pieces on a specific position
  const getPiecesOnPosition = (position) => {
    const pieces = [];
    
    gamePieces.forEach((playerPieces, playerIndex) => {
      if (!players[playerIndex].active) return;
      
      playerPieces.forEach((piece, pieceIndex) => {
        if (piece.position === position && !piece.completed) {
          pieces.push({
            playerIndex,
            pieceIndex,
            color: ['red', 'green', 'yellow', 'blue'][playerIndex],
            isMoving: piece.isMoving
          });
        }
      });
    });
    
    return pieces;
  };

  // Get board position coordinates for circular board
  const getBoardPosition = (index) => {
    const centerX = 300;
    const centerY = 300;
    const radius = 200;
    const angle = (index * 2 * Math.PI) / BOARD_SIZE;
    
    return {
      left: centerX + radius * Math.cos(angle) - 15,
      top: centerY + radius * Math.sin(angle) - 15
    };
  };

  if (!gameStarted) {
    return (
      <div style={styles.gameSetup}>
        <h1>🎲 Ludo Game Setup</h1>
        <div style={styles.playerSetup}>
          <h3>Select Players (minimum 2):</h3>
          {players.map((player, index) => (
            <div key={index} style={styles.playerOption}>
              <input
                type="checkbox"
                checked={player.active}
                onChange={() => togglePlayer(index)}
              />
              <span style={{...styles.playerName, color: getPlayerColor(player.color)}}>
                {player.name}
              </span>
            </div>
          ))}
        </div>
        <button 
          style={styles.startButton}
          onClick={startGame}
          disabled={players.filter(p => p.active).length < 2}
        >
          Start Game
        </button>
      </div>
    );
  }

  return (
    <div style={styles.ludoGame}>
      <h1>🎲 Ludo Game</h1>
      
      {winner !== null && (
        <div style={styles.winnerOverlay}>
          <div style={styles.winnerMessage}>
            <h2>🎉 {players[winner].name} Wins! 🎉</h2>
            <button style={styles.playAgainBtn} onClick={resetGame}>
              Play Again
            </button>
          </div>
        </div>
      )}
      
      <div style={styles.gameControls}>
        <div style={styles.currentPlayer}>
          <span>Current Player: </span>
          <span style={{
            ...styles.playerIndicator,
            backgroundColor: getPlayerColor(['red', 'green', 'yellow', 'blue'][currentPlayer])
          }}>
            {players[currentPlayer].name}
          </span>
        </div>
        
        <div style={styles.diceSection}>
          <div style={{
            ...styles.dice,
            ...(isRolling ? styles.diceRolling : {}),
            ...(rolled ? styles.diceRolled : {})
          }}>
            {diceValue || '🎲'}
          </div>
          <button 
            style={{
              ...styles.rollButton,
              ...(rolled || winner !== null || isRolling ? styles.buttonDisabled : {})
            }}
            onClick={rollDice}
            disabled={rolled || winner !== null || isRolling}
          >
            {isRolling ? 'Rolling...' : rolled ? 'Choose piece' : 'Roll Dice'}
          </button>
        </div>
      </div>

      {gameMessage && (
        <div style={styles.gameMessage}>
          {gameMessage}
        </div>
      )}
      
      {/* Game Board */}
      <div style={styles.ludoBoard}>
        {/* Four corner home areas */}
        <div style={{...styles.homeArea, ...styles.topLeft, backgroundColor: '#ffebee'}}>
          <h4 style={{color: '#e74c3c', margin: '10px 0'}}>Red Home</h4>
          <div style={styles.homeGrid}>
            {gamePieces[0].map((piece, index) => (
              <div
                key={index}
                style={{
                  ...styles.gamePiece,
                  ...styles.red,
                  ...(piece.position === -1 ? {} : styles.hidden),
                  ...(validMoves.includes(index) && currentPlayer === 0 ? styles.validMove : {}),
                  ...(piece.isMoving ? styles.moving : {})
                }}
                onClick={() => movePiece(0, index)}
              >
                R{index + 1}
              </div>
            ))}
          </div>
        </div>

        <div style={{...styles.homeArea, ...styles.topRight, backgroundColor: '#e8f5e8'}}>
          <h4 style={{color: '#27ae60', margin: '10px 0'}}>Green Home</h4>
          <div style={styles.homeGrid}>
            {gamePieces[1].map((piece, index) => (
              <div
                key={index}
                style={{
                  ...styles.gamePiece,
                  ...styles.green,
                  ...(piece.position === -1 ? {} : styles.hidden),
                  ...(validMoves.includes(index) && currentPlayer === 1 ? styles.validMove : {}),
                  ...(piece.isMoving ? styles.moving : {})
                }}
                onClick={() => movePiece(1, index)}
              >
                G{index + 1}
              </div>
            ))}
          </div>
        </div>

        <div style={{...styles.homeArea, ...styles.bottomLeft, backgroundColor: '#fffbf0'}}>
          <h4 style={{color: '#f1c40f', margin: '10px 0'}}>Yellow Home</h4>
          <div style={styles.homeGrid}>
            {gamePieces[2].map((piece, index) => (
              <div
                key={index}
                style={{
                  ...styles.gamePiece,
                  ...styles.yellow,
                  ...(piece.position === -1 ? {} : styles.hidden),
                  ...(validMoves.includes(index) && currentPlayer === 2 ? styles.validMove : {}),
                  ...(piece.isMoving ? styles.moving : {})
                }}
                onClick={() => movePiece(2, index)}
              >
                Y{index + 1}
              </div>
            ))}
          </div>
        </div>

        <div style={{...styles.homeArea, ...styles.bottomRight, backgroundColor: '#e3f2fd'}}>
          <h4 style={{color: '#3498db', margin: '10px 0'}}>Blue Home</h4>
          <div style={styles.homeGrid}>
            {gamePieces[3].map((piece, index) => (
              <div
                key={index}
                style={{
                  ...styles.gamePiece,
                  ...styles.blue,
                  ...(piece.position === -1 ? {} : styles.hidden),
                  ...(validMoves.includes(index) && currentPlayer === 3 ? styles.validMove : {}),
                  ...(piece.isMoving ? styles.moving : {})
                }}
                onClick={() => movePiece(3, index)}
              >
                B{index + 1}
              </div>
            ))}
          </div>
        </div>

        {/* Center home */}
        <div style={styles.centerHome}>
          <div style={styles.centerLogo}>
            🏠<br/>
            HOME
          </div>
        </div>

        {/* Board track */}
        {Array.from({length: BOARD_SIZE}, (_, pos) => {
          const position = getBoardPosition(pos);
          const pieces = getPiecesOnPosition(pos);
          const isSafe = SAFE_POSITIONS.includes(pos);
          const isStart = Object.values(HOME_POSITIONS).includes(pos);
          
          return (
            <div
              key={pos}
              style={{
                ...styles.trackCell,
                left: position.left,
                top: position.top,
                ...(isSafe ? styles.safeCell : {}),
                ...(isStart ? styles.startCell : {})
              }}
            >
              {isSafe && <div style={styles.star}>★</div>}
              {isStart && <div style={styles.startMarker}>S</div>}
              <div style={styles.positionNumber}>{pos}</div>
              <div style={styles.cellPieces}>
                {pieces.map((piece, index) => (
                  <div
                    key={`${piece.playerIndex}-${piece.pieceIndex}`}
                    style={{
                      ...styles.gamePiece,
                      ...styles.onBoard,
                      ...(piece.color === 'red' ? styles.red : {}),
                      ...(piece.color === 'green' ? styles.green : {}),
                      ...(piece.color === 'yellow' ? styles.yellow : {}),
                      ...(piece.color === 'blue' ? styles.blue : {}),
                      ...(validMoves.includes(piece.pieceIndex) && currentPlayer === piece.playerIndex ? styles.validMove : {}),
                      ...(piece.isMoving ? styles.moving : {}),
                      marginLeft: index * 3,
                      marginTop: index * 3
                    }}
                    onClick={() => movePiece(piece.playerIndex, piece.pieceIndex)}
                  >
                    {piece.color[0].toUpperCase()}{piece.pieceIndex + 1}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      
      <div style={styles.playerStatus}>
        {players.map((player, index) => (
          player.active && (
            <div key={index} style={{
              ...styles.playerInfo, 
              borderColor: getPlayerColor(player.color),
              ...(currentPlayer === index ? styles.activePlayerStatus : {})
            }}>
              <div style={styles.playerHeader}>
                <span style={styles.playerNameStatus}>{player.name}</span>
                <span style={styles.piecesCompleted}>
                  🏠 {gamePieces[index].filter(p => p.completed).length}/4
                </span>
              </div>
              <div style={styles.piecesInPlay}>
                In play: {gamePieces[index].filter(p => p.position !== -1 && !p.completed).length} | 
                In base: {gamePieces[index].filter(p => p.position === -1 && !p.completed).length}
              </div>
            </div>
          )
        ))}
      </div>

      <button style={styles.resetButton} onClick={resetGame}>
        🔄 Reset Game
      </button>
    </div>
  );
};


const styles = {
  ludoGame: {
    maxWidth: "900px",
    margin: "0 auto",
    padding: "20px",
    fontFamily: "Arial, sans-serif",
    textAlign: "center",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    minHeight: "100vh",
  },
  gameSetup: {
    maxWidth: "500px",
    margin: "50px auto",
    padding: "40px",
    background: "white",
    borderRadius: "20px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
  },
  playerSetup: { margin: "30px 0" },
  playerOption: {
    display: "flex",
    alignItems: "center",
    margin: "15px 0",
    fontSize: "18px",
  },
  playerName: { marginLeft: "10px", fontWeight: "bold" },
  startButton: {
    padding: "15px 30px",
    fontSize: "18px",
    background: "#27ae60",
    color: "white",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    transition: "all 0.3s",
  },
  gameControls: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "white",
    padding: "20px",
    borderRadius: "15px",
    marginBottom: "20px",
    boxShadow: "0 5px 15px rgba(0,0,0,0.2)",
  },
  currentPlayer: { fontSize: "18px", fontWeight: "bold" },
  playerIndicator: {
    padding: "8px 16px",
    borderRadius: "20px",
    color: "white",
    fontWeight: "bold",
    marginLeft: "10px",
  },
  diceSection: { display: "flex", alignItems: "center", gap: "15px" },
  dice: {
    width: "70px",
    height: "70px",
    background: "white",
    border: "3px solid #333",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "28px",
    fontWeight: "bold",
    boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
    transition: "all 0.3s",
  },
  diceRolling: {
    animation: "roll 0.1s infinite",
    background: "#f39c12",
    transform: "rotate(180deg)",
  },
  diceRolled: { background: "#27ae60", color: "white" },
  rollButton: {
    padding: "12px 24px",
    background: "#3498db",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "bold",
    transition: "all 0.3s",
  },
  buttonDisabled: { background: "#bdc3c7", cursor: "not-allowed" },
  gameMessage: {
    background: "#fff3cd",
    border: "1px solid #ffeaa7",
    borderRadius: "10px",
    padding: "15px",
    margin: "10px 0",
    fontSize: "16px",
    fontWeight: "bold",
    color: "#856404",
  },
  ludoBoard: {
    position: "relative",
    width: "600px",
    height: "600px",
    margin: "0 auto 30px",
    background: "#f8f9fa",
    border: "4px solid #333",
    borderRadius: "50%",
    boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
  },
  homeArea: {
    position: "absolute",
    width: "200px",
    height: "200px",
    border: "3px solid #333",
    borderRadius: "15px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  topLeft: { top: "50px", left: "50px" },
  topRight: { top: "50px", right: "50px" },
  bottomLeft: { bottom: "50px", left: "50px" },
  bottomRight: { bottom: "50px", right: "50px" },
  homeGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gridTemplateRows: "1fr 1fr",
    gap: "15px",
    padding: "20px",
    flex: 1,
    width: "100%",
    boxSizing: "border-box",
  },
  centerHome: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: "120px",
    height: "120px",
    border: "4px solid #333",
    background: "linear-gradient(45deg, #e74c3c, #27ae60, #f1c40f, #3498db)",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  centerLogo: {
    fontSize: "14px",
    fontWeight: "bold",
    color: "white",
    textShadow: "2px 2px 4px rgba(0,0,0,0.7)",
    textAlign: "center",
  },
  trackCell: {
    position: "absolute",
    width: "30px",
    height: "30px",
    border: "2px solid #333",
    background: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "5px",
    fontSize: "8px",
  },
  safeCell: { background: "#e8f5e8", borderColor: "#27ae60" },
  startCell: { background: "#fff3cd", borderColor: "#f39c12" },
  star: {
    position: "absolute",
    fontSize: "12px",
    color: "#27ae60",
    top: "-2px",
    left: "2px",
  },
  startMarker: {
    position: "absolute",
    fontSize: "8px",
    color: "#f39c12",
    top: "2px",
    right: "2px",
    fontWeight: "bold",
  },
  positionNumber: {
    position: "absolute",
    fontSize: "6px",
    color: "#666",
    bottom: "0px",
    left: "1px",
  },
  cellPieces: {
    position: "relative",
    width: "100%",
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  gamePiece: {
    width: "25px",
    height: "25px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontWeight: "bold",
    cursor: "pointer",
    transition: "all 0.3s",
    boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
    fontSize: "8px",
    border: "2px solid white",
  },
  onBoard: { width: "20px", height: "20px", fontSize: "7px" },
  red: { background: "#e74c3c", borderColor: "#c0392b" },
  green: { background: "#27ae60", borderColor: "#229954" },
  yellow: {
    background: "#f1c40f",
    color: "#333",
    borderColor: "#f39c12",
  },
  blue: { background: "#3498db", borderColor: "#2980b9" },
  hidden: { display: "none" },
  validMove: {
    boxShadow: "0 0 15px #ffd700, 0 0 25px #ffd700, 0 0 35px #ffd700",
    transform: "scale(1.2)",
    zIndex: 100,
    animation: "pulse 1s infinite",
  },
  moving: { animation: "bounce 0.8s ease-in-out", zIndex: 50 },
  winnerOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0,0,0,0.8)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  },
  winnerMessage: {
    background: "white",
    padding: "50px",
    borderRadius: "20px",
    textAlign: "center",
    boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
    animation: "celebration 1s ease-in-out",
  },
  playAgainBtn: {
    padding: "15px 30px",
    fontSize: "18px",
    background: "#27ae60",
    color: "white",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    marginTop: "20px",
    transition: "all 0.3s",
  },
  playerStatus: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "15px",
    marginTop: "20px",
  },
  playerInfo: {
    background: "white",
    padding: "15px",
    borderRadius: "10px",
    border: "3px solid",
    boxShadow: "0 3px 10px rgba(0,0,0,0.1)",
    transition: "all 0.3s",
  },
  activePlayerStatus: {
    background: "#f8f9fa",
    boxShadow: "0 5px 20px rgba(0,0,0,0.2)",
    transform: "scale(1.05)",
  },
  playerHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "8px",
  },
  playerNameStatus: { fontWeight: "bold", fontSize: "16px" },
  piecesCompleted: { fontSize: "14px", color: "#27ae60", fontWeight: "bold" },
  piecesInPlay: { fontSize: "12px", color: "#666" },
  resetButton: {
    padding: "12px 24px",
    fontSize: "16px",
    background: "#e74c3c",
    color: "white",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    marginTop: "20px",
    transition: "all 0.3s",
  },
};

// Add keyframe animations
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes roll {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  @keyframes bounce {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.3) translateY(-10px); }
  }
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.7; }
  }
  @keyframes celebration {
    0% { transform: scale(0.5) rotate(-180deg); opacity: 0; }
    50% { transform: scale(1.1) rotate(0deg); }
    100% { transform: scale(1) rotate(0deg); opacity: 1; }
  }
`;
document.head.appendChild(styleSheet);

export default LudoGame;
