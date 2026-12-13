import { useContext, useMemo, useState } from "react";
import Editor from "@monaco-editor/react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Download, Moon, Sun, Trash2 } from "lucide-react";
import { ThemeContext } from "../contexts/ThemeContext";
import PlayGroundHeader from "./PlayGroundHeader";
import { DEFAULT_MARKDOWN } from "../constants/defaultCodes";

/**
 * Build Tailwind-styled element renderers for react-markdown since Tailwind preflight resets base HTML tags.
 */
function createMarkdownComponents(darkMode) {
  const borderColor = darkMode ? "border-gray-700" : "border-gray-300";
  const mutedText = darkMode ? "text-gray-300" : "text-gray-700";
  const inlineCodeBg = darkMode ? "bg-gray-800 text-gray-100" : "bg-gray-200 text-gray-900";
  const blockBg = darkMode ? "bg-gray-900 border-gray-700" : "bg-gray-100 border-gray-300";

  return {
    h1: ({ children }) => <h1 className={`text-3xl font-bold pb-2 mb-4 border-b ${borderColor}`}>{children}</h1>,
    h2: ({ children }) => <h2 className={`text-2xl font-bold pb-1 mt-6 mb-3 border-b ${borderColor}`}>{children}</h2>,
    h3: ({ children }) => <h3 className="text-xl font-semibold mt-5 mb-2">{children}</h3>,
    h4: ({ children }) => <h4 className="text-lg font-semibold mt-4 mb-2">{children}</h4>,
    p: ({ children }) => <p className="mb-3 leading-relaxed">{children}</p>,
    ul: ({ children }) => <ul className="list-disc pl-6 mb-3 space-y-1">{children}</ul>,
    ol: ({ children }) => <ol className="list-decimal pl-6 mb-3 space-y-1">{children}</ol>,
    li: ({ children }) => <li className="leading-relaxed">{children}</li>,
    a: ({ href, children }) => (
      <a href={href} target="_blank" rel="noreferrer" className="text-blue-500 underline hover:text-blue-400">
        {children}
      </a>
    ),
    blockquote: ({ children }) => (
      <blockquote className={`border-l-4 border-blue-500 pl-4 py-1 my-3 italic ${mutedText}`}>
        {children}
      </blockquote>
    ),
    hr: () => <hr className={`my-4 ${borderColor}`} />,
    pre: ({ children }) => (
      <pre className={`p-3 rounded border overflow-x-auto my-3 text-sm font-mono ${blockBg}`}>{children}</pre>
    ),
    code: ({ className, children }) => {
      const isBlock = Boolean(className);
      if (isBlock) {
        return <code className="font-mono text-sm">{children}</code>;
      }
      return <code className={`px-1.5 py-0.5 rounded text-sm font-mono ${inlineCodeBg}`}>{children}</code>;
    },
    table: ({ children }) => (
      <div className="overflow-x-auto my-3">
        <table className={`w-full border-collapse border text-sm ${borderColor}`}>{children}</table>
      </div>
    ),
    th: ({ children }) => (
      <th className={`border px-3 py-2 text-left font-semibold ${borderColor} ${darkMode ? "bg-gray-800" : "bg-gray-100"}`}>
        {children}
      </th>
    ),
    td: ({ children }) => <td className={`border px-3 py-2 ${borderColor}`}>{children}</td>,
    input: ({ checked, ...props }) => (
      <input {...props} type="checkbox" checked={Boolean(checked)} readOnly className="mr-2 align-middle" />
    ),
  };
}

export default function MarkdownEditor() {
  const { theme, setTheme } = useContext(ThemeContext);
  const DarkMode = theme === "dark";
  const [markdown, setMarkdown] = useState(DEFAULT_MARKDOWN);

  const markdownComponents = useMemo(() => createMarkdownComponents(DarkMode), [DarkMode]);

  const downloadMarkdown = () => {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "document.md";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`h-screen flex flex-col overflow-hidden ${DarkMode ? "bg-gray-900 text-white" : "bg-white text-black"}`}>
      <PlayGroundHeader />

      <div className="flex flex-1 flex-col md:flex-row overflow-hidden">
        {/* Left: Markdown Editor */}
        <div className={`w-full h-1/2 md:h-full md:w-1/2 flex flex-col border-b-2 md:border-b-0 md:border-r-2 overflow-hidden ${DarkMode ? "bg-vscode border-gray-700" : "bg-white border-gray-300"}`}>
          <div className={`flex items-center justify-between px-3 py-2 border-b ${DarkMode ? "bg-gray-800 border-gray-700" : "bg-gray-200 border-gray-300"}`}>
            <span className="text-sm font-semibold">Markdown (document.md)</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                title="Clear"
                onClick={() => setMarkdown("")}
                className={`p-1.5 border rounded ${DarkMode ? "border-gray-600 hover:bg-gray-700" : "border-gray-400 hover:bg-gray-300"}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                title="Download .md"
                onClick={downloadMarkdown}
                className={`p-1.5 border rounded ${DarkMode ? "border-gray-600 hover:bg-gray-700" : "border-gray-400 hover:bg-gray-300"}`}
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                type="button"
                title="Toggle theme"
                onClick={() => setTheme(DarkMode ? "light" : "dark")}
                className={`p-1.5 border rounded ${DarkMode ? "border-gray-600 hover:bg-gray-700" : "border-gray-400 hover:bg-gray-300"}`}
              >
                {DarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-hidden">
            <Editor
              height="100%"
              width="100%"
              language="markdown"
              value={markdown}
              onChange={(val) => setMarkdown(val ?? "")}
              theme={DarkMode ? "vs-dark" : "vs-light"}
              options={{
                fontSize: 15,
                wordWrap: "on",
                minimap: { enabled: false },
              }}
            />
          </div>
        </div>

        {/* Right: Rendered Output */}
        <div className={`w-full h-1/2 md:h-full md:w-1/2 flex flex-col overflow-hidden ${DarkMode ? "bg-vscode text-white" : "bg-white text-black"}`}>
          <div className={`flex items-center justify-between px-3 py-2 border-b ${DarkMode ? "bg-gray-800 border-gray-700" : "bg-gray-200 border-gray-300"}`}>
            <span className="text-sm font-semibold">Output</span>
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            {markdown.trim() ? (
              <Markdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                {markdown}
              </Markdown>
            ) : (
              <p className={`text-sm ${DarkMode ? "text-gray-400" : "text-gray-500"}`}>
                Start typing Markdown on the left to see the preview...
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
