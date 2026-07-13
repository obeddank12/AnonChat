// Import Firebase modules directly from the web
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, push, onValue } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

// === 1. YOUR FIREBASE CONFIGURATION ===
const firebaseConfig = {
  apiKey: "AIzaSyAX47eb7BorhInvw93vxOJCWEz51w47iXE",
  authDomain: "anonchat-f2018.firebaseapp.com",
  databaseURL: "https://anonchat-f2018-default-rtdb.firebaseio.com",
  projectId: "anonchat-f2018",
  storageBucket: "anonchat-f2018.firebasestorage.app",
  messagingSenderId: "222011757629",
  appId: "1:222011757629:web:6244aa7ae937d615ecc654",
  measurementId: "G-WCPZJX4DW3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const chatRef = ref(db, 'class_chat');

// === 2. SETTINGS ===
const CLASS_PASSWORD = "RGN9"; 
const ALIASES = ["Phantom Medic", "Night Shift Ninja", "Sleepy Scrub", "Caffeine Drip", "Rogue Syringe", "Silent Stethoscope"];
let myAlias = "";

// === 3. DOM ELEMENTS ===
const loginContainer = document.getElementById('login-container');
const chatContainer = document.getElementById('chat-container');
const passwordInput = document.getElementById('password-input');
const loginBtn = document.getElementById('login-btn');
const errorMsg = document.getElementById('error-msg');
const messageInput = document.getElementById('message-input');
const sendBtn = document.getElementById('send-btn');
const messagesDiv = document.getElementById('messages');
const aliasDisplay = document.getElementById('user-alias-display');

// === 4. LOGIN LOGIC ===
loginBtn.addEventListener('click', () => {
    if (passwordInput.value === CLASS_PASSWORD) {
        // Assign a random alias to ensure anonymity
        myAlias = ALIASES[Math.floor(Math.random() * ALIASES.length)] + " " + Math.floor(Math.random() * 999);
        aliasDisplay.textContent = `You are: ${myAlias}`;
        
        // Switch from login screen to chat screen
        loginContainer.classList.add('hidden');
        chatContainer.classList.remove('hidden');
        
        // Start loading messages
        loadMessages();
    } else {
        errorMsg.classList.remove('hidden');
    }
});

// === 5. SENDING MESSAGES ===
function sendMessage() {
    const text = messageInput.value.trim();
    if (text === "") return; 

    // Save message to Firebase
    push(chatRef, {
        alias: myAlias,
        text: text,
        timestamp: Date.now()
    });

    // Clear input field after sending
    messageInput.value = "";
}

sendBtn.addEventListener('click', sendMessage);
messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

// === 6. LOADING MESSAGES ===
function loadMessages() {
    onValue(chatRef, (snapshot) => {
        messagesDiv.innerHTML = ""; // Clear screen to prevent duplicates
        const data = snapshot.val();
        
        if (!data) return;

        // Display all messages permanently
        Object.values(data).forEach(msg => {
            const msgEl = document.createElement('div');
            msgEl.classList.add('message');
            
            // Convert timestamp to readable time
            const date = new Date(msg.timestamp);
            const timeString = date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

            msgEl.innerHTML = `
                <div class="meta">
                    <span class="alias">${msg.alias}</span>
                    <span class="time">${timeString}</span>
                </div>
                <div class="text">${msg.text}</div>
            `;
            messagesDiv.appendChild(msgEl);
        });
        
        // Automatically scroll to the newest message at the bottom
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    });
}