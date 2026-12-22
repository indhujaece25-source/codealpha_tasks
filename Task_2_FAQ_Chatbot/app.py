
import json
import re
import nltk
import streamlit as st

from nltk.corpus import stopwords
from nltk.tokenize import wordpunct_tokenize
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Download required NLTK data
@st.cache_resource
def download_nltk_data():
    nltk.download("stopwords", quiet=True)
    return set(stopwords.words("english"))

STOP_WORDS = download_nltk_data()

# Load FAQ data
@st.cache_data
def load_faqs():
    with open("faqs.json", "r", encoding="utf-8") as file:
        return json.load(file)

faqs = load_faqs()

# Text preprocessing using NLTK
def preprocess_text(text):
    text = text.lower()
    text = re.sub(r"[^a-z\s]", " ", text)

    tokens = wordpunct_tokenize(text)

    cleaned_tokens = [
        word for word in tokens
        if word not in STOP_WORDS and len(word) > 1
    ]

    return " ".join(cleaned_tokens)

# Prepare FAQ documents
faq_documents = [
    preprocess_text(
        faq["question"] + " " + faq["keywords"]
    )
    for faq in faqs
]

# Convert FAQ text into TF-IDF vectors
vectorizer = TfidfVectorizer()
faq_vectors = vectorizer.fit_transform(faq_documents)

# Find the most similar FAQ
def find_answer(user_question):
    cleaned_question = preprocess_text(user_question)

    if not cleaned_question.strip():
        return "Please enter a valid question.", 0

    question_vector = vectorizer.transform([cleaned_question])

    similarities = cosine_similarity(
        question_vector,
        faq_vectors
    )

    best_match_index = similarities.argmax()
    best_score = similarities[0][best_match_index]

    if best_score < 0.15:
        return (
            "Sorry, I couldn't find a matching answer. "
            "Please contact the college office for help.",
            best_score
        )

    answer = faqs[best_match_index]["answer"]

    return answer, best_score


# Streamlit Chat Interface
st.set_page_config(
    page_title="College FAQ Chatbot",
    page_icon="🎓",
    layout="centered"
)

st.title("🎓 College FAQ Chatbot")

st.write(
    "Welcome! Ask me questions about college admission, "
    "courses, fees, hostel, placements and more."
)

# Store chat history
if "messages" not in st.session_state:
    st.session_state.messages = [
        {
            "role": "assistant",
            "content": "Hello! How can I help you today?"
        }
    ]

# Display previous messages
for message in st.session_state.messages:
    with st.chat_message(message["role"]):
        st.write(message["content"])

# User input
user_question = st.chat_input("Type your college question here...")

if user_question:
    st.session_state.messages.append(
        {"role": "user", "content": user_question}
    )

    answer, score = find_answer(user_question)

    st.session_state.messages.append(
        {"role": "assistant", "content": answer}
    )

    st.rerun()
