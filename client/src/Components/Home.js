import { useContext } from "react";
import { Link } from "react-router-dom";
import { ThemeContext } from "../contexts/ThemeContext";
import PlayGroundHeader from "./PlayGroundHeader";
import { Code2, FileText, Globe } from "lucide-react";

const editors = [
  {
    title: "Code Editor",
    description: "Write, compile, and run code across multiple languages.",
    path: "/code-editor",
    icon: Code2,
  },
  {
    title: "MD Editor",
    description: "Create and preview Markdown documents.",
    path: "/md-editor",
    icon: FileText,
  },
  {
    title: "HTML Editor",
    description: "Build and preview HTML pages.",
    path: "/html-editor",
    icon: Globe,
  },
];

export default function Home() {
  const { theme } = useContext(ThemeContext);
  const DarkMode = theme === "dark";

  return (
    <div className={`min-h-screen flex flex-col ${DarkMode ? "bg-gray-900 text-white" : "bg-white text-black"}`}>
      <PlayGroundHeader />

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <h1 className="text-4xl font-extrabold mb-3 text-center">Welcome to CodeBite</h1>
        <p className={`text-base mb-10 text-center ${DarkMode ? "text-gray-300" : "text-gray-600"}`}>
          Choose an editor to get started.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
          {editors.map(({ title, description, path, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              className={`p-6 rounded-lg border-2 transition-colors flex flex-col gap-3 ${
                DarkMode
                  ? "bg-vscode border-gray-700 hover:border-blue-500 text-white"
                  : "bg-gray-50 border-gray-300 hover:border-black text-black"
              }`}
            >
              <Icon className="w-8 h-8" />
              <h2 className="text-xl font-bold">{title}</h2>
              <p className={`text-sm ${DarkMode ? "text-gray-400" : "text-gray-600"}`}>{description}</p>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
