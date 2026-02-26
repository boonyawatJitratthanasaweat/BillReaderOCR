# BillReader 🧾

BillReader is a web application built with React and Vite that allows users to extract and process data from bills and receipts. It leverages Optical Character Recognition (OCR) and AI to identify and parse information, making it easier to digitize and manage expenses.

## ✨ Features

- **Document Parsing**: Extract text from images and PDFs using `tesseract.js` and `pdfjs-dist`.
- **AI Integration**: Powered by Google Generative AI (`@google/generative-ai`) and OpenRouter models.
- **Interactive UI**: Drag-and-drop functionality built with `@dnd-kit`, smooth animations with `framer-motion`, and beautifully styled with Tailwind CSS.

## 🚀 Getting Started

Follow these steps to set up the project locally and start contributing!

### Prerequisites

- Node.js (version 18 or higher recommended)
- npm, yarn, or pnpm

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd BillReader
```

### 2. Install dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 3. Environment Variables

Create a `.env` file in the root directory and add the required API keys. You can use `.env.example` as a reference if available, or ask a maintainer for access.

Required keys:

```env
VITE_GEMINI_API_KEY=your_gemini_api_key
VITE_OPENROUTER_API_KEY=your_openrouter_api_key
VITE_OPENROUTER_MODEL=allenai/molmo-2-8b:free
```

### 4. Run the development server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser to see the app running.

## 🛠️ Tech Stack

- **Framework**: [React](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **State Management / Data Fetching**: Standard React Hooks
- **AI / LLMs**: Google Gemini API, OpenRouter
- **OCR & Document Processing**: Tesseract.js, PDF.js
- **UI Interactions**: dnd-kit (Drag & Drop), Framer Motion (Animations), Lucide React (Icons)

## 🤝 Contributing

We welcome contributions! To get started:

1. Fork the project.
2. Create your feature branch (`git checkout -b feature/AmazingFeature`).
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

Please make sure to follow the existing code style and run `npm run lint` before submitting your code.

## 📝 License

This project is licensed under the MIT License.
