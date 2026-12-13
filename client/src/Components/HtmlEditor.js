import { useContext, useEffect, useMemo, useState } from "react";
import Editor from "@monaco-editor/react";
import { Download, Moon, Play, Sun, Trash2 } from "lucide-react";
import { ThemeContext } from "../contexts/ThemeContext";
import PlayGroundHeader from "./PlayGroundHeader";
import { DEFAULT_CSS, DEFAULT_HTML, DEFAULT_JS } from "../constants/defaultCodes";

const TABS = [
  { id: "html", label: "HTML", filename: "index.html", language: "html" },
  { id: "css", label: "CSS", filename: "styles.css", language: "css" },
  { id: "js", label: "JS", filename: "script.js", language: "javascript" },
];

/**
 * Build a self-contained HTML document combining HTML, CSS, and JS.
 */
function buildHtmlDocument({ html, css, js }) {
  const safeJs = js.replace(/<\/script>/gi, "<\\/script>");

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <style>${css}</style>
  </head>
  <body>
    ${html}
    <script>
      ${safeJs}
    </script>
  </body>
</html>`;
}

export default function HtmlEditor() {
  const { theme, setTheme } = useContext(ThemeContext);
  const DarkMode = theme === "dark";

  const [activeTab, setActiveTab] = useState("html");
  const [html, setHtml] = useState(DEFAULT_HTML);
  const [css, setCss] = useState(DEFAULT_CSS);
  const [js, setJs] = useState(DEFAULT_JS);

  const [debouncedCode, setDebouncedCode] = useState({ html: DEFAULT_HTML, css: DEFAULT_CSS, js: DEFAULT_JS });
  const [runCounter, setRunCounter] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedCode({ html, css, js });
    }, 300);
    return () => clearTimeout(timer);
  }, [html, css, js]);

  const srcDoc = useMemo(
    () => buildHtmlDocument(debouncedCode),
    [debouncedCode]
  );

  const currentTabMeta = TABS.find((t) => t.id === activeTab) || TABS[0];

  const getTabValue = () => {
    if (activeTab === "css") return css;
    if (activeTab === "js") return js;
    return html;
  };

  const setTabValue = (value) => {
    const next = value ?? "";
    if (activeTab === "css") setCss(next);
    else if (activeTab === "js") setJs(next);
    else setHtml(next);
  };

  const handleRun = () => {
    setDebouncedCode({ html, css, js });
    setRunCounter((c) => c + 1);
  };

  const handleDownload = () => {
    const bundle = buildHtmlDocument({ html, css, js });
    const blob = new Blob([bundle], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "index.html";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`h-screen flex flex-col overflow-hidden ${DarkMode ? "bg-gray-900 text-white" : "bg-white text-black"}`}>
      <PlayGroundHeader />

      <div className="flex flex-1 flex-col md:flex-row overflow-hidden">
        {/* Left: Tabbed HTML / CSS / JS Editor */}
        <div className={`w-full h-1/2 md:h-full md:w-1/2 flex flex-col border-b-2 md:border-b-0 md:border-r-2 overflow-hidden ${DarkMode ? "bg-vscode border-gray-700" : "bg-white border-gray-300"}`}>
          <div className={`flex items-center justify-between px-3 py-2 border-b ${DarkMode ? "bg-gray-800 border-gray-700" : "bg-gray-200 border-gray-300"}`}>
            <div className="flex items-center gap-1">
              {TABS.map((tab) => {
                const isActive = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 py-1 text-sm font-semibold rounded transition-colors ${
                      isActive
                        ? DarkMode
                          ? "bg-blue-700 text-white"
                          : "bg-black text-white"
                        : DarkMode
                          ? "text-gray-300 hover:bg-gray-700"
                          : "text-gray-700 hover:bg-gray-300"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                title={`Clear ${currentTabMeta.label}`}
                onClick={() => setTabValue("")}
                className={`p-1.5 border rounded ${DarkMode ? "border-gray-600 hover:bg-gray-700" : "border-gray-400 hover:bg-gray-300"}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                title="Download bundled index.html"
                onClick={handleDownload}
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
              <button
                type="button"
                onClick={handleRun}
                className={`px-3 py-1 rounded text-sm font-bold text-white flex items-center gap-1 ${DarkMode ? "bg-blue-700 hover:bg-blue-600" : "bg-black hover:bg-gray-700"}`}
              >
                <Play className="w-3.5 h-3.5" />
                Run
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-hidden">
            <Editor
              height="100%"
              width="100%"
              path={currentTabMeta.filename}
              language={currentTabMeta.language}
              value={getTabValue()}
              onChange={setTabValue}
              theme={DarkMode ? "vs-dark" : "vs-light"}
              options={{
                fontSize: 15,
                wordWrap: "on",
                minimap: { enabled: false },
              }}
            />
          </div>
        </div>

        {/* Right: Sandboxed Live Preview */}
        <div className={`w-full h-1/2 md:h-full md:w-1/2 flex flex-col overflow-hidden ${DarkMode ? "bg-vscode text-white" : "bg-white text-black"}`}>
          <div className={`flex items-center justify-between px-3 py-2 border-b ${DarkMode ? "bg-gray-800 border-gray-700" : "bg-gray-200 border-gray-300"}`}>
            <span className="text-sm font-semibold">Output</span>
          </div>

          <div className="flex-1 overflow-hidden bg-white">
            <iframe
              key={runCounter}
              title="HTML Preview"
              srcDoc={srcDoc}
              sandbox="allow-scripts"
              className="w-full h-full border-0"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
