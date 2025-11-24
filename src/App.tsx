import { useState, useCallback } from 'react';
import './App.css';
import LegoViewer from './components/LegoViewer';
import { parseMPD, LDrawStep, MPDFile } from './parser/ldrawParser';

function App() {
  const [mpdFile, setMpdFile] = useState<MPDFile | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file extension
    if (!file.name.toLowerCase().endsWith('.mpd') && !file.name.toLowerCase().endsWith('.ldr')) {
      setError('Please upload a valid .mpd or .ldr file');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const content = await file.text();
      const parsed = parseMPD(content);

      if (!parsed.mainModel || parsed.mainModel.steps.length === 0) {
        setError('No building steps found in the file');
        setIsLoading(false);
        return;
      }

      setMpdFile(parsed);
      setCurrentStep(0);
    } catch (err) {
      setError(`Failed to parse file: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleNewFile = useCallback(() => {
    setMpdFile(null);
    setCurrentStep(0);
    setError(null);
  }, []);

  const goToPreviousStep = useCallback(() => {
    setCurrentStep(prev => Math.max(0, prev - 1));
  }, []);

  const goToNextStep = useCallback(() => {
    if (!mpdFile) return;
    setCurrentStep(prev => Math.min(mpdFile.mainModel.steps.length - 1, prev + 1));
  }, [mpdFile]);

  // Get commands to display for current step
  const getCommandsUpToStep = (stepIndex: number): LDrawStep['commands'] => {
    if (!mpdFile) return [];

    // Accumulate all commands up to and including the current step
    const commands: LDrawStep['commands'] = [];
    for (let i = 0; i <= stepIndex && i < mpdFile.mainModel.steps.length; i++) {
      commands.push(...mpdFile.mainModel.steps[i].commands);
    }
    return commands;
  };

  const currentStepCommands = mpdFile ? getCommandsUpToStep(currentStep) : [];
  const totalSteps = mpdFile?.mainModel.steps.length || 0;

  return (
    <div className="app">
      <header className="header">
        <h1>🧱 LEGO 3D Instructions Viewer</h1>
        <p>Upload .mpd or .ldr files to view step-by-step building instructions</p>
      </header>

      <main className="main-content">
        {!mpdFile && !isLoading && (
          <div className="upload-area">
            <label htmlFor="file-upload" className="upload-box">
              <h2>📂 Upload LEGO File</h2>
              <p>Drag and drop your .mpd or .ldr file here, or click to browse</p>
              <button type="button">Choose File</button>
              <input
                id="file-upload"
                type="file"
                accept=".mpd,.ldr"
                onChange={handleFileUpload}
              />
            </label>
            {error && (
              <div className="error">
                <strong>Error:</strong> {error}
              </div>
            )}
          </div>
        )}

        {isLoading && (
          <div className="loading">
            <div className="spinner"></div>
            <p>Loading LEGO model...</p>
          </div>
        )}

        {mpdFile && !isLoading && (
          <div className="viewer-container">
            <div className="canvas-container">
              <LegoViewer commands={currentStepCommands} />
            </div>

            <div className="controls">
              <div className="step-controls">
                <div className="control-buttons">
                  <button
                    onClick={goToPreviousStep}
                    disabled={currentStep === 0}
                  >
                    ⬅️ Previous
                  </button>
                  <button
                    onClick={goToNextStep}
                    disabled={currentStep >= totalSteps - 1}
                  >
                    Next ➡️
                  </button>
                </div>
                <div className="step-info">
                  Step {currentStep + 1} / {totalSteps}
                </div>
              </div>

              <button className="new-file-btn" onClick={handleNewFile}>
                📁 Load New File
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
