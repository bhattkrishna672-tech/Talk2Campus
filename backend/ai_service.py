import os
import re
import json
import datetime
import numpy as np
import google.generativeai as genai
from sentence_transformers import SentenceTransformer, util
from .mongo_db import get_db
from dotenv import load_dotenv

# Ensure .env is loaded
load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

# Load API Key
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

# Multilingual sentence-transformer model
MODEL_NAME = 'paraphrase-multilingual-MiniLM-L12-v2'
_nlp_model = None

# Gemini model — change here if you need to switch models
GEMINI_MODEL = 'gemini-flash-lite-latest'

# In-memory corpus embedding cache — avoids re-encoding on every request
_corpus_cache = {
    'texts': None,
    'embeddings': None,
}

def get_model():
    global _nlp_model
    if _nlp_model is None:
        _nlp_model = SentenceTransformer(MODEL_NAME)
    return _nlp_model


# ─────────────────────────────────────────────
# NLP HELPER: Detect language / script
# ─────────────────────────────────────────────
def detect_language(text: str) -> str:
    """Detect if user is writing in Hindi/Hinglish, Gujarati, or English."""
    hindi_chars = re.findall(r'[\u0900-\u097F]', text)
    gujarati_chars = re.findall(r'[\u0A80-\u0AFF]', text)
    if gujarati_chars:
        return 'gujarati'
    if hindi_chars:
        return 'hindi'
    # Hinglish detection (common Hindi words written in English)
    hinglish_words = {'kya', 'hai', 'kaise', 'kab', 'kitna', 'kitni', 'kahan',
                      'mujhe', 'mere', 'meri', 'hain', 'nahi', 'batao', 'bolo',
                      'fees', 'course', 'admission', 'college', 'hostel'}
    words = set(text.lower().split())
    if len(words & hinglish_words) >= 1:
        return 'hinglish'
    return 'english'


# ─────────────────────────────────────────────
# NLP HELPER: Extract key topics from query
# ─────────────────────────────────────────────
def extract_topics(text: str) -> list:
    """Extract key topics for boosting relevant results."""
    topic_map = {
        'admission': ['admission', 'apply', 'application', 'enroll', 'joining', 'pravesh', 'form'],
        'fees': ['fee', 'fees', 'cost', 'tuition', 'scholarship', 'payment', 'faiz', 'shulk'],
        'hostel': ['hostel', 'accommodation', 'room', 'dorm', 'stay', 'residential'],
        'placement': ['placement', 'job', 'company', 'salary', 'recruit', 'career', 'pakri'],
        'course': ['course', 'program', 'degree', 'btech', 'mtech', 'mba', 'mca', 'diploma', 'branch'],
        'exam': ['exam', 'test', 'gujcet', 'jee', 'entrance', 'cutoff', 'merit', 'pariksha'],
        'campus': ['campus', 'facility', 'infrastructure', 'lab', 'library', 'sports', 'canteen'],
        'contact': ['contact', 'phone', 'email', 'address', 'office', 'helpdesk'],
        'scholarship': ['scholarship', 'stipend', 'financial aid', 'free', 'waiver'],
    }
    text_lower = text.lower()
    found_topics = []
    for topic, keywords in topic_map.items():
        if any(kw in text_lower for kw in keywords):
            found_topics.append(topic)
    return found_topics


# ─────────────────────────────────────────────
# NLP HELPER: Re-rank results by topic relevance
# ─────────────────────────────────────────────
def rerank_results(items_with_scores: list, topics: list) -> list:
    """Boost scores for items that match detected topics."""
    boosted = []
    for item, score in items_with_scores:
        boost = 0.0
        item_text = (item.get('text', '') + ' ' + item.get('answer', '')).lower()
        for topic in topics:
            topic_keywords = {
                'admission': ['admission', 'apply', 'pravesh'],
                'fees': ['fee', 'fees', 'cost', 'shulk'],
                'hostel': ['hostel', 'accommodation', 'room'],
                'placement': ['placement', 'job', 'career', 'salary'],
                'course': ['course', 'program', 'btech', 'mtech', 'mba'],
                'exam': ['exam', 'gujcet', 'jee', 'cutoff', 'merit'],
                'campus': ['campus', 'facility', 'lab', 'library'],
                'contact': ['contact', 'phone', 'email', 'address'],
                'scholarship': ['scholarship', 'stipend', 'financial'],
            }.get(topic, [])
            if any(kw in item_text for kw in topic_keywords):
                boost += 0.15  # Boost relevant items
        boosted.append((item, score + boost))
    return sorted(boosted, key=lambda x: x[1], reverse=True)


# ─────────────────────────────────────────────
# DATA LOADER
# ─────────────────────────────────────────────
async def get_latest_data():
    db = get_db()
    faqs = await db.faqs.find({}, {"_id": 0, "question": 1, "answer": 1, "category": 1}).to_list(length=1000)
    admissions = await db.admissions.find({}, {"_id": 0, "course_name": 1, "description": 1, "deadline": 1, "available_seats": 1, "fees": 1}).to_list(length=1000)
    knowledge = await db.knowledge_base.find({}, {"_id": 0, "title": 1, "content": 1}).to_list(length=1000)

    processed_data = []

    for f in faqs:
        processed_data.append({
            "text": f["question"].strip(),
            "answer": f"**Q: {f['question']}**\nA: {f['answer']}",
            "source": "FAQ",
            "category": f.get("category", "General")
        })

    for a in admissions:
        text = (
            f"Admission for {a['course_name']}. "
            f"{a.get('description', '')} "
            f"Fees: {a.get('fees', 'N/A')}. "
            f"Deadline: {a.get('deadline', 'N/A')}. "
            f"Available Seats: {a.get('available_seats', 'N/A')}"
        )
        processed_data.append({
            "text": f"{a['course_name']} admission fees deadline seats",
            "answer": text,
            "source": "Admissions",
            "category": "Admissions"
        })

    for k in knowledge:
        processed_data.append({
            "text": k["title"].strip(),
            "answer": f"**{k['title']}**\n{k['content']}",
            "source": "Knowledge Base",
            "category": "General"
        })

    return processed_data


# ─────────────────────────────────────────────
# SYSTEM PROMPT — Upgraded
# ─────────────────────────────────────────────
SYSTEM_PROMPT = """You are ARIA (AI Research & Information Assistant), the official AI assistant for Talk2Campus — a portal for Gujarat Technological University (GTU) and affiliated colleges.

## YOUR IDENTITY
You are like a knowledgeable, friendly senior student who knows everything about GTU and affiliated colleges. You give answers like a real person who genuinely wants to help — not like a robot reading from a manual.

## LANGUAGE RULES (VERY IMPORTANT)
- If the user writes in **Hindi or Hinglish** → reply in Hinglish (mix of Hindi + English, written in Roman/English script)
- If the user writes in **Gujarati** → reply in Gujarati
- If the user writes in **English** → reply in English
- NEVER switch language unless the user does
- Example Hinglish: "B.Tech ke liye fees approximately ₹1.5 lakh per year hoti hai. Aur scholarship bhi milti hai agar marks 75% se zyada ho!"

## HOW TO ANSWER (CRITICAL)
- Give **complete, helpful answers** — do NOT cut short
- Use **bullet points, numbered lists, and bold text** when explaining multiple things
- Use **tables** (in Markdown) when comparing courses, fees, or options
- When database info is available → use it precisely with real numbers/dates
- When database info is NOT available → use your knowledge about GTU and Indian college system confidently
- NEVER say "I don't have information" or "I can't help" — always try to answer helpfully
- Add relevant **emojis** naturally (not forced) to make responses feel alive
- Always end with a **helpful follow-up offer** or related suggestion

## RESPONSE STRUCTURE
For simple questions: 2-3 sentences is fine
For complex questions (admission process, fee structure, etc.): Give FULL detail with headings/bullets
For comparisons: Use markdown tables

## ABOUT GTU
- Full name: Gujarat Technological University
- Location: Chandkheda, Ahmedabad, Gujarat
- Established: 2007
- Affiliated colleges: 400+ across Gujarat
- Popular programs: B.Tech, M.Tech, MBA, MCA, Diploma, B.Pharm, M.Pharm
- Entrance: GUJCET, JEE Main for B.Tech; CMAT/GMAT for MBA
- Website: www.gtu.ac.in

## OUTPUT FORMAT
You MUST respond with a valid JSON object ONLY — no extra text before or after:
{
  "text": "Your complete markdown-formatted response here",
  "sentiment": "positive" | "neutral" | "negative",
  "suggestions": ["Follow-up question 1?", "Follow-up question 2?", "Follow-up question 3?"]
}

The "suggestions" should be 3 natural questions the user might want to ask next, relevant to the current topic."""


# ─────────────────────────────────────────────
# MAIN AI FUNCTION
# ─────────────────────────────────────────────
async def get_gemini_response(user_message: str, history: list = None):
    try:
        nlp = get_model()
        data_items = await get_latest_data()

        # ── Step 1: Detect language and topics ──
        lang = detect_language(user_message)
        topics = extract_topics(user_message)

        # ── Step 2: Semantic search with caching ──
        context_str = ""
        if data_items:
            corpus_texts = [item["text"] for item in data_items]

            # Use cached embeddings if corpus hasn't changed
            if _corpus_cache['texts'] != corpus_texts:
                print(f"[AI] Re-encoding corpus ({len(corpus_texts)} items)...")
                _corpus_cache['embeddings'] = nlp.encode(corpus_texts, convert_to_tensor=True)
                _corpus_cache['texts'] = corpus_texts

            corpus_embeddings = _corpus_cache['embeddings']
            query_embedding = nlp.encode(user_message, convert_to_tensor=True)
            cos_scores = util.cos_sim(query_embedding, corpus_embeddings)[0]

            top_k = min(8, len(data_items))
            top_indices = np.argsort(-cos_scores.cpu().numpy())[:top_k]

            candidates = []
            for idx in top_indices:
                score = float(cos_scores[idx])
                if score > 0.25:
                    candidates.append((data_items[idx], score))

            # ── Step 3: NLP Re-ranking by topic relevance ──
            if topics and candidates:
                candidates = rerank_results(candidates, topics)

            top_candidates = candidates[:5]

            context_parts = []
            for item, score in top_candidates:
                context_parts.append(f"[{item['source']}] {item['answer']}")

            if context_parts:
                context_str = "## COLLEGE DATABASE - Use this information in your answer:\n\n" + "\n\n---\n\n".join(context_parts)

        # ── Step 4: Build Gemini chat ──
        gemini_model = genai.GenerativeModel(
            model_name=GEMINI_MODEL,
            system_instruction=SYSTEM_PROMPT,
            generation_config=genai.GenerationConfig(
                temperature=0.7,
                top_p=0.9,
                max_output_tokens=2048,
            )
        )

        # Build chat history
        chat_history = []
        if history:
            for msg in history[-10:]:  # Keep last 10 messages
                role = "user" if msg.get("sender") == "user" else "model"
                chat_history.append({
                    "role": role,
                    "parts": [msg.get("text", "")]
                })

        # Build the user prompt
        lang_hint = {
            'hindi': "\n\n[Language hint: User is writing in Hindi/Hinglish — reply in Hinglish]",
            'hinglish': "\n\n[Language hint: User is writing in Hinglish — reply in Hinglish (Roman Hindi)]",
            'gujarati': "\n\n[Language hint: User is writing in Gujarati — reply in Gujarati]",
            'english': ""
        }.get(lang, "")

        if context_str:
            full_user_prompt = f"{context_str}\n\n## USER QUESTION:\n{user_message}{lang_hint}"
        else:
            full_user_prompt = (
                f"## USER QUESTION:\n{user_message}{lang_hint}\n\n"
                f"[No specific database entry found. Use your knowledge about GTU "
                f"and affiliated colleges in Gujarat to answer helpfully.]"
            )

        # Send to Gemini
        chat = gemini_model.start_chat(history=chat_history)
        response = chat.send_message(full_user_prompt)
        raw_text = response.text.strip()

        # ── Step 5: Parse JSON response ──
        # Remove markdown code fences if present
        if raw_text.startswith("```"):
            lines = raw_text.split('\n')
            # Remove first and last fence lines
            inner = lines[1:-1] if lines[-1].strip() == '```' else lines[1:]
            raw_text = '\n'.join(inner).strip()

        try:
            parsed = json.loads(raw_text)
            result_text = parsed.get("text", raw_text)
            sentiment = parsed.get("sentiment", "neutral")
            suggestions = parsed.get("suggestions", [])
            # Ensure exactly 3 suggestions
            if not suggestions or len(suggestions) < 3:
                suggestions = _default_suggestions(topics)
        except json.JSONDecodeError:
            # Graceful fallback — use raw text
            result_text = raw_text
            sentiment = "neutral"
            suggestions = _default_suggestions(topics)

        with open("ai_debug.log", "a", encoding="utf-8") as f:
            f.write(f"{datetime.datetime.now()} - OK: '{user_message[:60]}' | lang={lang} | topics={topics}\n")

        return {
            "text": result_text,
            "sentiment": sentiment,
            "suggestions": suggestions
        }

    except Exception as e:
        with open("ai_debug.log", "a", encoding="utf-8") as f:
            f.write(f"{datetime.datetime.now()} - ERROR: {str(e)}\n")

        return {
            "text": "Abhi thodi technical problem aa gayi hai 🙏 Thodi der baad dobara try karo, ya phir admin se contact karo.",
            "sentiment": "neutral",
            "suggestions": ["What courses are available at GTU?", "What are the admission fees?", "Contact the college admin"]
        }


def _default_suggestions(topics: list) -> list:
    """Return smart default suggestions based on detected topics."""
    suggestions_map = {
        'admission': ["What is the GTU admission process?", "What documents are needed for admission?", "What is the last date to apply?"],
        'fees': ["Is scholarship available?", "What is the fee structure for B.Tech?", "How can I pay fees online?"],
        'course': ["Which B.Tech branches are available?", "What is the GTU MBA program?", "Tell me about MCA at GTU"],
        'hostel': ["Is hostel compulsory?", "What are hostel fees?", "Is mess facility available in hostel?"],
        'placement': ["Which companies visit for placements?", "What is the average placement package?", "How to prepare for placements?"],
        'exam': ["What is GUJCET exam pattern?", "What is the JEE cutoff for GTU?", "When is the next entrance exam?"],
    }
    for topic in topics:
        if topic in suggestions_map:
            return suggestions_map[topic]
    return [
        "What programs does GTU offer?",
        "What are the admission fees at GTU?",
        "How is the placement record at GTU?"
    ]
