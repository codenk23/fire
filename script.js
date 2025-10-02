const { useState, useEffect, useRef } = React;

function App() {
  const [original, setOriginal] = useState(null);
  const [compressed, setCompressed] = useState(null);
  const [quality, setQuality] = useState(0.7);
  const [fileName, setFileName] = useState("");
  const [isDark, setIsDark] = useState(false);

  const dropRef = useRef();

  // Handle file upload
  const handleFile = async (file) => {
    if (!file) return;
    setOriginal(URL.createObjectURL(file));
    setFileName(file.name);

    const options = {
      maxSizeMB: 1,
      maxWidthOrHeight: 800,
      useWebWorker: true,
      initialQuality: quality
    };

    try {
      const compressedFile = await imageCompression(file, options);
      setCompressed(URL.createObjectURL(compressedFile));
    } catch (err) {
      alert("Error compressing image!");
      console.error(err);
    }
  };

  // Drag & Drop
  useEffect(() => {
    const dropArea = dropRef.current;

    const handleDragOver = (e) => {
      e.preventDefault();
      dropArea.classList.add("drag-over");
    };
    const handleDragLeave = () => dropArea.classList.remove("drag-over");
    const handleDrop = (e) => {
      e.preventDefault();
      dropArea.classList.remove("drag-over");
      handleFile(e.dataTransfer.files[0]);
    };

    dropArea.addEventListener("dragover", handleDragOver);
    dropArea.addEventListener("dragleave", handleDragLeave);
    dropArea.addEventListener("drop", handleDrop);

    return () => {
      dropArea.removeEventListener("dragover", handleDragOver);
      dropArea.removeEventListener("dragleave", handleDragLeave);
      dropArea.removeEventListener("drop", handleDrop);
    };
  }, []);

  // Download compressed image
  const handleDownload = () => {
    if (!compressed) return;
    const link = document.createElement("a");
    link.href = compressed;
    link.download = "compressed_" + fileName;
    link.click();
  };

  return (
    <div className={`p-6 rounded-xl shadow-lg text-center w-full bg-white ${isDark ? "bg-gray-800 text-white" : "bg-white text-gray-800"}`}>
      <h1 className="text-2xl font-bold mb-4">🖼️ Smart Image Compressor</h1>

      {/* Dark mode toggle */}
      <button 
        className="mb-4 px-3 py-1 rounded bg-gray-300 dark:bg-gray-700"
        onClick={() => setIsDark(!isDark)}
      >
        {isDark ? "☀️ Light Mode" : "🌙 Dark Mode"}
      </button>

      {/* Drag & Drop Area */}
      <div 
        ref={dropRef}
        id="drop-area"
        className={`border-2 border-dashed p-6 mb-4 rounded cursor-pointer ${isDark ? "border-gray-400" : "border-gray-600"}`}
        onClick={() => document.getElementById("fileInput").click()}
      >
        <p>📤 Drag & drop an image here, or click to select</p>
        <input type="file" id="fileInput" accept="image/*" className="hidden" onChange={(e) => handleFile(e.target.files[0])} />
      </div>

      {/* Quality Slider */}
      <div className="mb-4 text-left">
        <label className="font-semibold">Compression Quality: {(quality*100).toFixed(0)}%</label>
        <input
          type="range"
          min="0.1"
          max="1"
          step="0.1"
          value={quality}
          onChange={(e) => setQuality(parseFloat(e.target.value))}
          className="w-full mt-2"
        />
      </div>

      {/* Original Image */}
      {original && (
        <div className="mb-4">
          <h2 className="font-semibold">Original:</h2>
          <img src={original} alt="Original" className="rounded shadow mt-2 w-full" />
        </div>
      )}

      {/* Compressed Image */}
      {compressed && (
        <div className="mb-4">
          <h2 className="font-semibold">Compressed:</h2>
          <img src={compressed} alt="Compressed" className="rounded shadow mt-2 w-full" />
          <button 
            onClick={handleDownload} 
            className="mt-3 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            ⬇️ Download
          </button>
        </div>
      )}
    </div>
  );
}

// Render the App
ReactDOM.render(<App />, document.getElementById("root"));
