// Import Firebase modules directly from the web for GitHub Pages compatibility
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, push, onValue } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

// === 1. FIREBASE CONFIGURATION ===
// Your specific project credentials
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

// Initialize the Firebase App and Database connection
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const chatRef = ref(db, 'class_chat');

// === 2. SETTINGS ===
const CLASS_PASSWORD = "Class2026"; // Change this to whatever you want your class to use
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
        // Assign random alias so everyone remains anonymous
        myAlias = ALIASES[Math.floor(Math.random() * ALIASES.length)] + " " + Math.floor(Math.random() * 999);
        aliasDisplay.textContent = `You are: ${myAlias}`;
        
        // Hide login, show chat
        loginContainer.classList.add('hidden');
        chatContainer.classList.remove('hidden');
        
        // Start fetching messages
        loadMessages();
    } else {
        errorMsg.classList.remove('hidden');
    }
});

// === 5. SENDING MESSAGES ===
function sendMessage() {
    const text = messageInput.value.trim();
    if (text === "") return; // Don't send empty messages

    // Push the new message to your Firebase database
    push(chatRef, {
        alias: myAlias,
        text: text,
        timestamp: Date.now()
    });

    // Clear the input box after sending
    messageInput.value = "";
}

// Send on button click or 'Enter' key
sendBtn.addEventListener('click', sendMessage);
messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

// === 6. LOADING AND FILTERING MESSAGES ===
function loadMessages() {
    // This listens for any new data in the database in real-time
    onValue(chatRef, (snapshot) => {
        messagesDiv.innerHTML = ""; // Clear current messages
        const data = snapshot.val();
        
        if (!data) return;

        const now = Date.now();
        const fortyEightHours = 48 * 60 * 60 * 1000; // 48 hours in milliseconds

        // Loop through all messages in the database
        Object.values(data).forEach(msg => {
            // Only render the message if it is less than 48 hours old
            if (now - msg.timestamp <= fortyEightHours) {
                const msgEl = document.createElement('div');
                msgEl.classList.add('message');
                
                // Format the timestamp into a readable time (e.g., 10:30 AM)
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
            }
        });
        
        // Auto-scroll to the newest message at the bottom
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    });
}