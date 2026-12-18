# AI Text Summarizer

An AI-powered web application designed to simplify reading and understanding lengthy content by transforming it into clear, concise, and organized summaries.

Users can provide content through text input, document uploads, or website URLs, then customize the length and format of the generated summary.

## ✨ Features

- **Multiple Input Methods:** Enter text, upload documents, or provide a URL.
- **Document Processing:** Extract text from TXT, PDF, and DOCX files.
- **Customizable Summary Length:** Choose between short, medium, and long summaries.
- **Flexible Summary Formats:** Generate summaries as paragraphs, bullet points, or key takeaways.
- **AI-Powered Summarization:** Generate summaries using the Groq API.
- **User Authentication Interface:** Sign up and log in using browser local storage.
- **Save Summaries:** Store generated summaries locally in the browser.
- **Responsive Design:** Adaptable interface for different screen sizes.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Page structure |
| CSS3 | Styling and animations |
| JavaScript | Functionality and API integration |
| Bootstrap 5 | Responsive layout and components |
| Groq API | AI-powered text summarization |
| PDF.js | Extracting text from PDF files |
| Mammoth.js | Extracting text from DOCX files |
| Local Storage | Storing user information and saved summaries |

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/your-repository-name.git
```

### 2. Open the Project

Open the project folder in Visual Studio Code.

### 3. Configure the API Key

- Create an API key through the [Groq Console](https://console.groq.com/keys).
- Open the main JavaScript file.
- Replace the placeholder with your own API key:

```javascript
var ApiKey = "YOUR_API_KEY";
```

Make sure the API key is not committed to GitHub.

### 4. Run the Application

Use the Live Server extension in Visual Studio Code to open `index.html` in your browser.

## 📖 How to Use

1. Choose an input method: text, document, or URL.
2. Provide the content you want to summarize.
3. Select the desired summary length.
4. Choose your preferred summary format.
5. Click **Generate** to create your summary.
6. View and save the generated result.

## ⚠️ Important Notes

- User information and saved summaries are stored in the browser's Local Storage.
- Authentication is implemented for demonstration purposes only and is not secure production authentication.
- A valid Groq API key and access to the selected model are required for summarization.
- Since this is a frontend-only project, API keys added to client-side JavaScript are not secure for public deployment. A backend is recommended to protect API credentials.

## 🎯 Project Purpose

This project was developed to demonstrate frontend web development skills, API integration, file handling, client-side storage, and interactive user interface design.

---

**Developed as a Frontend Web Development Project.**
