import React from "react";
import { useNavigate } from "react-router-dom";

const First_page = () => {
  const navigate = useNavigate();

  const handlemode = () => {
    navigate("/SelectType");
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>🎲 Welcome to Ludo Game 🎲</h1>
        <p style={styles.text}>Let’s roll the dice and begin the fun!</p>
        <button style={styles.button} onClick={handlemode}>
          Tap to Continue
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
    background: "linear-gradient(135deg, #ffcc70, #c850c0, #4158d0)", // attractive gradient
  },
  card: {
    backgroundColor: "white",
    padding: "40px",
    borderRadius: "20px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
    textAlign: "center",
    width: "350px",
  },
  title: {
    fontSize: "28px",
    fontWeight: "bold",
    marginBottom: "15px",
    color: "#333",
  },
  text: {
    fontSize: "16px",
    marginBottom: "20px",
    color: "#555",
  },
  button: {
    padding: "12px 20px",
    fontSize: "16px",
    borderRadius: "10px",
    border: "none",
    background: "linear-gradient(135deg, #4158d0, #c850c0)",
    color: "white",
    cursor: "pointer",
    transition: "0.3s ease",
  },
};

export default First_page;
