from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import google.generativeai as genai
from datetime import datetime
import json
import os

app = Flask(__name__)
CORS(app)

DB_PATH = os.path.join('data', 'db.json')

# Phase 17: Nexus Ultra-Intelligence Config
# USER: INSERT YOUR GEMINI API KEY BELOW (Get it at https://aistudio.google.com/app/apikey)
GEMINI_API_KEY = "AIzaSyCqXj1CCQtbg9BogrzPSbREvOggj2E68M8" 

if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel('gemini-flash-latest')
else:
    model = None
    print("WARNING: GEMINI_API_KEY missing. Running in Local Insight Mode.")

def load_db():
    default_db = {"users": {}}
    if not os.path.exists(DB_PATH):
        return default_db
    try:
        with open(DB_PATH, 'r') as f:
            content = f.read()
            if not content.strip():
                return default_db
            data = json.loads(content)
            if 'users' not in data: data['users'] = {}
            return data
    except Exception:
        return default_db

def save_db(data):
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    with open(DB_PATH, 'w') as f:
        json.dump(data, f, indent=4)

@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({"error": "Missing username or password"}), 400
    
    db = load_db()
    if username in db['users']:
        return jsonify({"error": "Username already exists"}), 409
    
    db['users'][username] = {
        "password": generate_password_hash(password),
        "history": [],
        "settings": {"energyCoins": 0, "streak": 0}
    }
    save_db(db)
    return jsonify({"status": "success", "message": "User registered"})

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    db = load_db()
    user = db['users'].get(username)
    
    if user and check_password_hash(user['password'], password):
        return jsonify({
            "status": "success", 
            "username": username,
            "settings": user['settings']
        })
    
    return jsonify({"error": "Invalid credentials"}), 401

@app.route('/api/history', methods=['GET'])
def get_history():
    username = request.args.get('username')
    print(f"DEBUG: Fetching history for {username}")
    db = load_db()
    user = db['users'].get(username)
    if not user:
        print(f"DEBUG: User {username} not found")
        return jsonify({"error": "User not found"}), 404
    return jsonify(user.get('history', []))

@app.route('/api/checkin', methods=['POST'])
def add_entry():
    data = request.json
    username = data.get('username')
    entry = data.get('entry')
    print(f"DEBUG: Check-in request for {username}")
    
    if not username or not entry:
        return jsonify({"error": "Invalid request"}), 400
        
    db = load_db()
    user = db['users'].get(username)
    if not user:
        print(f"DEBUG: User {username} not found during check-in")
        return jsonify({"error": "User not found"}), 404
        
    user['history'].append(entry)
    print(f"DEBUG: Appended entry for {username}. Total entries: {len(user['history'])}")
    
    # Update coins
    current_coins = user['settings'].get('energyCoins', 0)
    user['settings']['energyCoins'] = current_coins + 50
        
    save_db(db)
    return jsonify({"status": "success", "coins": user['settings']['energyCoins']})


@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.json
    username = data.get('username')
    message = data.get('message', '')
    
    db = load_db()
    user = db['users'].get(username)
    if not user:
        return jsonify({"error": "User not found"}), 404
        
    history = user.get('history', [])
    coins = user['settings'].get('energyCoins', 0)
    
    # Phase 19: Real-Time Precision (AI Chronolith)
    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    # Context Augmentation (Feeding History to AI)
    context = f"You are Dr. Nexus, a world-class AI Wellness & Student Success Coach. The current timestamp is {now}. Current student: '{username}'. "
    if history:
        # Take the most recent 10 logs for better context
        last_logs = history[-10:]
        context += f"History Slice (Latest): {[l['score'] for l in last_logs]}. "
        context += f"Most Recent Session: {last_logs[-1]}. "
    context += "INSTRUCTIONS: 1. ALWAYS respond in clear BULLET POINTS. 2. Use BOLD for key terms. 3. Address the student's status based on the current date/time. 4. keep your tone professional yet encouraging."

    # Use Gemini if key is present, else fallback
    if model:
        try:
            prompt = f"SYSTEM CONTEXT: {context}\nUSER MESSAGE: {message}"
            response_ai = model.generate_content(prompt)
            return jsonify({"response": response_ai.text, "persona": "Dr. Nexus (Gemini Ultra)"})
        except Exception as e:
            error_msg = str(e)
            print(f"Gemini Error: {error_msg}")
            return jsonify({"response": f"I'm having a synchronization error with my neural core ({error_msg}). Let me use my local insights: " + get_local_fallback(message, history, coins), "persona": "Dr. Nexus (Fallback)"})
    else:
        return jsonify({"response": get_local_fallback(message, history, coins), "persona": "Dr. Nexus (Local)"})

def get_local_fallback(message, history, coins):
    message = message.lower()
    if "how am i doing" in message or "status" in message or "analyze" in message:
        if not history: return "Start your first session so I can analyze your resilience."
        avg_score = sum(e['score'] for e in history) / len(history)
        return f"Based on your logs, your average risk is {avg_score:.1f}%. Keep tracking!"
    elif "rest" in message or "break" in message:
        return "Try the 25/5 Pomodoro technique on our Focus page."
    return "I am currently running in Local Mode. Add a Gemini API Key to my backend to unlock my full global knowledge base!"

@app.route('/api/settings', methods=['GET'])
def get_settings():
    username = request.args.get('username')
    db = load_db()
    user = db['users'].get(username)
    if not user:
        return jsonify({"error": "User not found"}), 404
    return jsonify(user['settings'])

if __name__ == '__main__':
    print("\n" + "="*40)
    print(" NEXUS BACKEND IS LIVE!")
    print(" Local View: http://127.0.0.1:5000")
    print(" Network View: Check your IP address")
    print("="*40 + "\n")
    app.run(host='0.0.0.0', port=5000, debug=True)
