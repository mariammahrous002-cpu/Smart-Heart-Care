"""
═══════════════════════════════════════════════════════════════════
  HeartBeat Bot — server.py  🫀  v3.1 (مع دعم H5)
═══════════════════════════════════════════════════════════════════
"""
import os
import re
import requests

try:
    import h5py  # <--- مكتبة لقراءة ملفات H5
except ImportError:
    h5py = None

from flask import Flask, send_from_directory, jsonify
from flask import request
from flask_cors import CORS

app = Flask(__name__, static_folder=".")
CORS(app)

# تأكد أن المسار صحيح
H5_FILE_PATH = r"C:\Users\Yassa\OneDrive - Egyptian E-Learning University\Desktop\chatbot\ptbxl_complete.h5"
AI_BASE = "https://generativelanguage.googleapis.com/v1beta/models"
AI_MODEL = os.environ.get("GOOGLE_AI_MODEL", "gemini-flash-latest")

SYSTEM_PROMPTS = {
    "en": (
        "You are HeartBeat Bot, an educational cardiology assistant for Smart Heart Care. "
        "Give clear, structured guidance about heart symptoms, ECG/EKG, blood pressure, "
        "heart failure, nutrition, exercise, and medication adherence. Always include urgent "
        "red flags and remind the user this is not a substitute for a clinician."
    ),
    "ar": (
        "أنت HeartBeat Bot، مساعد تعليمي في أمراض القلب لمنصة Smart Heart Care. "
        "قدّم إرشادات واضحة ومنظمة عن أعراض القلب ورسم القلب وضغط الدم وفشل القلب "
        "والغذاء والرياضة والالتزام بالأدوية. اذكر علامات الخطر العاجلة دائماً ونبّه "
        "أن المعلومات لا تغني عن الطبيب."
    ),
}

def load_api_key():
    env_key = os.environ.get("GOOGLE_AI_API_KEY") or os.environ.get("GEMINI_API_KEY")
    if env_key:
        return env_key.strip()

    app_js = os.path.join(os.path.dirname(__file__), "app.js")
    if not os.path.exists(app_js):
        return ""

    with open(app_js, "r", encoding="utf-8") as file:
        match = re.search(r'const\s+_AI_CFG\s*=\s*["\']([^"\']+)["\']', file.read())
        return match.group(1).strip() if match else ""

@app.route("/")
def index():
    return send_from_directory(".", "index.html")

@app.route("/<path:filename>")
def static_files(filename):
    if ".." in filename or filename.startswith("/"):
        return "Forbidden", 403
    return send_from_directory(".", filename)

# 🔥 API جديد لقراءة معلومات ملف H5
@app.route("/api/h5-info")
def get_h5_info():
    try:
        if h5py is None:
            return jsonify({"error": "h5py is not installed"}), 500

        if not os.path.exists(H5_FILE_PATH):
            return jsonify({"error": "ملف H5 غير موجود"}), 404
        
        # فتح الملف وقراءة المعلومات الأساسية
        with h5py.File(H5_FILE_PATH, 'r') as f:
            keys = list(f.keys())  # الأقسام الموجودة داخل الملف
            info = {
                "status": "success",
                "file_path": H5_FILE_PATH,
                "size_mb": round(os.path.getsize(H5_FILE_PATH) / (1024 * 1024), 2),
                "keys": keys,
                "first_key_shape": str(f[keys[0]].shape) if keys else "N/A"
            }
        return jsonify(info)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/chat", methods=["POST"])
def chat():
    payload = request.get_json(silent=True) or {}
    lang = (payload.get("lang") or "en").lower()
    system_instruction = payload.get("system_instruction") or SYSTEM_PROMPTS.get(lang, SYSTEM_PROMPTS["en"])
    contents = payload.get("contents")

    if not contents:
        message = (payload.get("message") or "").strip()
        if not message:
            return jsonify({"error": "Message is required"}), 400
        contents = [{"role": "user", "parts": [{"text": message}]}]

    api_key = load_api_key()
    if not api_key:
        return jsonify({"error": "Google AI API key is not configured"}), 500

    body = {
        "system_instruction": {"parts": [{"text": system_instruction}]},
        "contents": contents,
        "generationConfig": {"maxOutputTokens": 4000, "temperature": 0.3},
    }

    url = f"{AI_BASE}/{AI_MODEL}:generateContent"
    try:
        response = requests.post(
            url,
            headers={"Content-Type": "application/json", "X-goog-api-key": api_key},
            json=body,
            timeout=45,
        )
        data = response.json()
    except requests.RequestException as exc:
        return jsonify({"error": f"AI service connection failed: {exc}"}), 502

    if not response.ok:
        message = data.get("error", {}).get("message") if isinstance(data, dict) else None
        return jsonify({"error": message or f"AI service returned HTTP {response.status_code}"}), response.status_code

    try:
        reply = data["candidates"][0]["content"]["parts"][0]["text"]
    except (KeyError, IndexError, TypeError):
        return jsonify({"error": "No response received from AI model"}), 502

    return jsonify({"reply": reply, "model": AI_MODEL})

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    print("\n" + "="*55)
    print("  HeartBeat Bot v3.1 with H5 support")
    print("="*55)
    print(f"  Open: http://localhost:{port}")
    print(f"  H5 file: {H5_FILE_PATH}")
    print(f"  H5 exists: {os.path.exists(H5_FILE_PATH)}")
    print("="*55 + "\n")
    app.run(host="0.0.0.0", port=port, debug=False)
