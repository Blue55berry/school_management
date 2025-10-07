import React, { useState } from 'react';
import api from '../../api';

const MarkUploader = ({ onExtractComplete }) => {
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [examType, setExamType] = useState("");

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === "application/pdf") {
      setFile(selectedFile);
      setError("");
    } else {
      setFile(null);
      setError("Please select a valid PDF file");
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!file) {
      setError("Please select a file to upload");
      return;
    }

    if (!examType) {
      setError("Please select an exam type");
      return;
    }

    setError("");
    setIsUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append("markSheet", file);
    formData.append("examType", examType);

    try {
      const response = await api.post("/api/marks/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(percentCompleted);
        },
      });

      setIsUploading(false);

      // Start extraction process
      setExtracting(true);

      try {
        const extractResponse = await api.get(
          `/api/marks/extract/${response.data.fileId}`
        );
        setExtracting(false);

        // Pass the extracted data to the parent component
        if (onExtractComplete) {
          onExtractComplete(extractResponse.data.marks, examType);
        }
      } catch (extractError) {
        setExtracting(false);
        setError(
          "Failed to extract data from PDF: " +
            (extractError.response?.data?.message || extractError.message)
        );
      }
    } catch (uploadError) {
      setIsUploading(false);
      setError(
        "Failed to upload file: " +
          (uploadError.response?.data?.message || uploadError.message)
      );
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md mb-6">
      <div className="bg-primary-700 text-white px-4 py-3 rounded-t-lg">
        <h2 className="text-lg font-semibold">Upload Student Marks PDF</h2>
      </div>
      <div className="p-5">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 relative">
            <span className="block sm:inline">{error}</span>
            <button
              className="absolute top-0 bottom-0 right-0 px-4 py-3"
              onClick={() => setError("")}
            >
              <span className="sr-only">Close</span>
              <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
              </svg>
            </button>
          </div>
        )}

        <form onSubmit={handleUpload}>
          <div className="mb-4">
            <label
              htmlFor="examType"
              className="block text-gray-700 text-sm font-bold mb-2"
            >
              Select Exam Type
            </label>
            <select
              id="examType"
              value={examType}
              onChange={(e) => setExamType(e.target.value)}
              required
              disabled={isUploading || extracting}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            >
              <option value="">Select an exam type</option>
              <option value="quarterly">Quarterly Exam</option>
              <option value="halfYearly">Half Yearly Exam</option>
              <option value="annual">Annual Exam</option>
            </select>
          </div>

          <div className="mb-4">
            <label
              htmlFor="pdfFile"
              className="block text-gray-700 text-sm font-bold mb-2"
            >
              Upload Mark Sheet PDF
            </label>
            <input
              type="file"
              id="pdfFile"
              accept=".pdf"
              onChange={handleFileChange}
              disabled={isUploading || extracting}
              className="block w-full text-sm text-gray-500
                file:mr-4 file:py-2 file:px-4
                file:rounded file:border-0
                file:text-sm file:font-semibold
                file:bg-primary-50 file:text-primary-700
                hover:file:bg-primary-100"
            />
            <p className="mt-1 text-xs text-gray-500">
              Upload a PDF file containing student marks.
            </p>
          </div>

          {isUploading && (
            <div className="mb-4">
              <div className="bg-gray-200 rounded-full h-2.5 mb-2">
                <div
                  className="bg-blue-600 h-2.5 rounded-full"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
              <p className="text-center text-sm text-gray-600">
                Uploading file... {uploadProgress}%
              </p>
            </div>
          )}

          {extracting && (
            <div className="mb-4 flex items-center justify-center text-gray-600">
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              <span>
                Extracting data from PDF. This may take a few moments...
              </span>
            </div>
          )}

          <div className="flex justify-center">
            <button
              type="submit"
              className={`w-full py-2 px-4 rounded font-bold ${
                !file || isUploading || extracting
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-primary-600 hover:bg-primary-700 text-white"
              }`}
              disabled={!file || isUploading || extracting}
            >
              {isUploading || extracting ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  {isUploading ? "Uploading..." : "Extracting data..."}
                </span>
              ) : (
                <span className="flex items-center justify-center">
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    ></path>
                  </svg>
                  Upload and Process
                </span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MarkUploader;
