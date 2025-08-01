import React, { useState, useRef, useEffect } from "react";

const ChatBox = () => {
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hi! I am a AI Chatbot Ask me if it will rain in Tamil Nadu." }
  ]);
  const [input, setInput] = useState("");

  const messagesEndRef = useRef(null);
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(scrollToBottom, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    // Show user message
    setMessages((prev) => [...prev, { from: "user", text: input }]);

    try {
      const response = await fetch("http://127.0.0.1:8000/query/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input }),
      });

      const data = await response.json();

      // Format bot reply based on response
      let reply = "";
      if (data.error) {
        reply = `Error: ${data.error}`;
      } else {
        reply = `Prediction for ${data.city} on ${data.date} at ${data.time}:\n${data.message}`;
        if (data.temperature && data.temperature !== "N/A") {
          reply += `\n🌡️ Estimated Temperature: ${data.temperature}`;
        }
      }

      setMessages((prev) => [...prev, { from: "bot", text: reply }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { from: "bot", text: "Error: Could not reach the server." }
      ]);
    }

    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      sendMessage();
    }
  };

  return (
    <div className="chat-container">
      <div className="chat-messages">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`message ${msg.from === "user" ? "user-msg" : "bot-msg"}`}
          >
            {msg.text.split("\n").map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="chat-input-area">
        <input
          type="text"
          placeholder="Ask about rain (e.g. Will it rain in Chennai tomorrow at 5pm?)"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="chat-input"
        />
        <button onClick={sendMessage} className="send-button">Send</button>
      </div>
    </div>
  );
};

export default ChatBox;
