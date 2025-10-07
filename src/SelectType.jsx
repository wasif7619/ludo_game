import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const SelectType = () => {
  const [players, setPlayers] = useState(null);
  const [colors, setColors] = useState([]);
  const [playerNames, setPlayerNames] = useState([]);
  const navigate =useNavigate();
  
  const handleColorSelect = (c) => {
    if (colors.includes(c)) {
      setColors(colors.filter((col) => col !== c));
    } else {
      if (colors.length < players) {
        setColors([...colors, c]);
      } else {
        alert(`You can only pick ${players} colors.`);
      }
    }
  };

  const handleNameChange = (index, value) => {
    const updatedNames = [...playerNames];
    updatedNames[index] = value;
    setPlayerNames(updatedNames);
  };

  const handleSubmit = () => {
    if (!players || colors.length !== players) {
      alert("Please select correct number of players and colors!");
      return;
    }

    if (playerNames.length !== players || playerNames.some((n) => !n.trim())) {
      alert("Please enter all player names!");
      return;
    }

    // Merge players with their colors
    const playerData = playerNames.map((name, index) => ({
      name,
      color: colors[index],
    }));

    // alert("Game Setup: " + JSON.stringify(playerData, null, 2));
    navigate("/Mainscreen", { state: { playerData } });
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>🎲 Ludo Setup 🎲</h2>

        {/* Player Mode */}
        <p style={styles.subtitle}>Select Number of Players:</p>
        <div style={styles.options}>
          {[2, 3, 4].map((num) => (
            <button
              key={num}
              style={{
                ...styles.optionButton,
                backgroundColor: players === num ? "#4158d0" : "#eee",
                color: players === num ? "white" : "black",
              }}
              onClick={() => {
                setPlayers(num);
                setColors([]);
                setPlayerNames(Array(num).fill("")); // reset names
              }}
            >
              {num} Players
            </button>
          ))}
        </div>

        {/* Color Selection */}
        {players && (
          <>
            <p style={styles.subtitle}>Choose {players} Color(s):</p>
            <div style={styles.options}>
              {["Red", "Yellow", "Green", "Blue"].map((c) => (
                <button
                  key={c}
                  style={{
                    ...styles.colorButton,
                    backgroundColor: c.toLowerCase(),
                    border: colors.includes(c)
                      ? "3px solid black"
                      : "2px solid transparent",
                    opacity:
                      players && colors.length >= players && !colors.includes(c)
                        ? 0.5
                        : 1,
                  }}
                  onClick={() => handleColorSelect(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </>
        )}

        {/* Player Names */}
        {players &&
          playerNames.map((name, index) => (
            <div key={index}>
              <p style={styles.subtitle}>Player {index + 1} Name:</p>
              <input
                style={styles.input}
                placeholder={`Enter name for Player ${index + 1}`}
                type="text"
                value={name}
                onChange={(e) => handleNameChange(index, e.target.value)}
              />
            </div>
          ))}

        {/* Continue Button */}
        <button
          style={{
            ...styles.continueButton,
            background:
              players &&
              colors.length === players &&
              playerNames.length === players &&
              playerNames.every((n) => n.trim())
                ? "linear-gradient(135deg, #4158d0, #c850c0)"
                : "#ccc",
            cursor:
              players &&
              colors.length === players &&
              playerNames.length === players &&
              playerNames.every((n) => n.trim())
                ? "pointer"
                : "not-allowed",
          }}
          onClick={handleSubmit}
          disabled={
            !players ||
            colors.length !== players ||
            playerNames.length !== players ||
            playerNames.some((n) => !n.trim())
          }
        >
           Continue
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg, #ffcc70, #c850c0, #4158d0)",
  },
  card: {
    backgroundColor: "white",
    padding: "30px",
    borderRadius: "20px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
    textAlign: "center",
    width: "400px",
    overflowY: "auto",
    maxHeight: "90vh",
  },
  title: {
    fontSize: "26px",
    fontWeight: "bold",
    marginBottom: "20px",
    color: "#333",
  },
  subtitle: {
    fontSize: "16px",
    marginTop: "15px",
    marginBottom: "10px",
    fontWeight: "500",
  },
  options: {
    display: "flex",
    justifyContent: "center",
    gap: "10px",
    marginBottom: "15px",
    flexWrap: "wrap",
  },
  optionButton: {
    padding: "10px 15px",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "500",
    transition: "0.3s ease",
  },
  colorButton: {
    padding: "12px 18px",
    borderRadius: "50%",
    border: "2px solid transparent",
    cursor: "pointer",
    fontSize: "14px",
    color: "white",
    fontWeight: "600",
    transition: "0.3s ease",
  },
  input: {
    width: "90%",
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    marginBottom: "15px",
    fontSize: "14px",
  },
  continueButton: {
    marginTop: "10px",
    padding: "12px 20px",
    borderRadius: "10px",
    border: "none",
    color: "white",
    fontSize: "16px",
    fontWeight: "600",
    transition: "0.3s ease",
  },
};

export default SelectType;
