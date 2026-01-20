import { useEffect, useState } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';

interface FileSelectorProps {
  onFileSelect: (filename: string) => void;
}

const FileSelector = ({ onFileSelect }: FileSelectorProps) => {
  const [files, setFiles] = useState<string[]>([]);
  const [selectedFile, setSelectedFile] = useLocalStorage<string | null>('selectedCsvFile', null);

  useEffect(() => {
    const fetchFiles = async () => {
      try {
        const response = await fetch('/api/files');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data: string[] = await response.json();
        setFiles(data);
        // If no file is selected yet, or the previously selected file is no longer available, select the first one
        if (!selectedFile || !data.includes(selectedFile)) {
          if (data.length > 0) {
            setSelectedFile(data[0]);
            onFileSelect(data[0]);
          }
        } else {
          onFileSelect(selectedFile);
        }
      } catch (error) {
        console.error("Failed to fetch file list:", error);
      }
    };

    fetchFiles();
  }, [onFileSelect]); // Removed selectedFile from dependencies to avoid infinite loop when setting it internally

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const filename = event.target.value;
    setSelectedFile(filename);
    onFileSelect(filename);
  };

  return (
    <div className="file-selector">
      <label htmlFor="csv-file-select">Select CSV File:</label>
      <div className="select-wrapper">
        <select id="csv-file-select" value={selectedFile || ''} onChange={handleChange}>
          <option value="" disabled>--Please choose a file--</option>
          {files.map((file) => (
            <option key={file} value={file}>
              {file}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default FileSelector;
