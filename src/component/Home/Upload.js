import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import { MAX_FILES, MAX_FILE_SIZE } from "../../constant";
import { getFileType, saveDocument } from "../../common/documents";
import { ProgressBar } from "../../common/ProgressBar";
import "./Upload.css";
import { filesize } from "filesize";

function Upload() {
  // Every item keeps a selected file together with its details and its tag
  const [files, setFiles] = useState([]);
  const [progress, setProgress] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const isCancelled = useRef(false);
  const inputFile = useRef(null);
  const inputFolder = useRef(null);
  const navigate = useNavigate();

  // Hide the progress bar 3 seconds after the last file
  useEffect(() => {
    if (isUploading) return;
    const timer = setTimeout(() => setProgress(null), 3000);
    return () => clearTimeout(timer);
  }, [isUploading]);

  const backPage = () => {
    isCancelled.current = true;
    navigate("/");
  };

  const handleSelectFiles = (event) => {
    inputFile.current.value = "";
    inputFile.current.click();
  };
  const handleSelectFolder = (event) => {
    inputFolder.current.value = "";
    inputFolder.current.click();
  };

  const onChangeFiles = (event) => {
    const newFiles = [];
    const bigFiles = [];

    Array.from(event.target.files).forEach((file) => {
      if (file.name === ".DS_Store") return;
      if (file.size > MAX_FILE_SIZE) {
        bigFiles.push(file.name);
        return;
      }
      newFiles.push({
        key: uuidv4(),
        data: file,
        // "photos/2023/cat.jpg" -> "photos/2023/"
        folder: (file.webkitRelativePath || "").slice(0, -file.name.length),
        file: file.name,
        type: getFileType(file.name),
        size: file.size,
        tag: "",
      });
    });

    if (bigFiles.length !== 0) {
      const maxSize = filesize(MAX_FILE_SIZE, { base: 1, standard: "jedec" });
      alert(`Not added, larger than ${maxSize}:\n${bigFiles.join("\n")}`);
    }
    if (files.length + newFiles.length > MAX_FILES) {
      alert(`Nothing was added, the limit is ${MAX_FILES} files for 1 upload`);
      return;
    }
    setFiles([...newFiles, ...files]);
  };

  const handleUploadFiles = async (event) => {
    event.preventDefault();
    if (files.length === 0) {
      return;
    }

    setIsUploading(true);
    try {
      for (const item of files) {
        if (isCancelled.current) break;

        setProgress({ item, percentage: 0, status: "in-progress" });
        await saveDocument(item, ({ transferredBytes }) => {
          const percentage = Math.round((transferredBytes / (item.size || 1)) * 100);
          setProgress({ item, percentage, status: "in-progress" });
        });
        setProgress({ item, percentage: 100, status: "success" });
        // Files that are not uploaded yet stay in the list to try again
        setFiles((items) => items.filter(({ key }) => key !== item.key));
      }
    } catch (error) {
      alert(`Error occured while upload the documents. ${error.message}`);
    }
    setIsUploading(false);
  };

  const setTagFile = (key, tag) => {
    setFiles((items) =>
      items.map((item) => (item.key === key ? { ...item, tag } : item))
    );
  };

  return (
    <div className="upload-body">
      {progress && (
        <ProgressBar
          status={progress.status}
          percentage={progress.percentage}
          additionalInfo={filesize(progress.item.size, { base: 1, standard: "jedec" })}
          description={progress.item.type}
          label={progress.item.file}
        />
      )}
      <div className="title content-header">Upload files</div>
      <div className="content-body">
        <button
          type="button"
          className="btn btn-gray text-normal"
          onClick={handleSelectFolder}
          disabled={isUploading}
        >
          Add folder
        </button>
        <input
          type="file"
          style={{ display: "none" }}
          webkitdirectory="true"
          mozdirectory="true"
          directory=""
          aria-label="Choose folder"
          ref={inputFolder}
          onChange={onChangeFiles}
        />
        &nbsp;&nbsp;
        <input
          id="myInput"
          type="file"
          aria-label="Choose files"
          ref={inputFile}
          style={{ display: "none" }}
          onChange={onChangeFiles}
          multiple
        />
        <button
          type="button"
          className="btn btn-gray text-normal"
          onClick={handleSelectFiles}
          disabled={isUploading}
        >
          Add files
        </button>
        &nbsp;
        <div className="upload-content">
          <div className="mt-4 pt-25">
            <div className="table-title">
              <div className="row-custome text-normal text-black pt-70 pb-70">
                <div className="col-3">Name</div>
                <div className="col-3 bleft">Folder</div>
                <div className="col-2 bleft">Size</div>
                <div className="col bleft">Tag</div>
              </div>
            </div>

            <div className="document-table">
              {files.map((item) => (
                <div
                  className="row-custome table-body text-normal pt-25 pb-25 mt-2"
                  key={item.key}
                >
                  <div className="col-3 hidden-long">{item.file}</div>
                  <div className="col-3 hidden-long">{item.folder}</div>
                  <div className="col-2">{filesize(item.size, { base: 1, standard: "jedec" })}</div>
                  <div className="col">
                    <input
                      type="text"
                      className="text-normal text-line"
                      aria-label={`Tag of ${item.file}`}
                      onChange={(e) => setTagFile(item.key, e.target.value)}
                      value={item.tag}
                      disabled={isUploading}
                    ></input>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="content-footer">
        <button
          type="button"
          className="btn btn-cancel text-normal"
          onClick={backPage}
        >
          Cancel
        </button>
        &nbsp;&nbsp;
        <button
          type="button"
          className="btn btn-blue text-normal"
          onClick={handleUploadFiles}
          disabled={isUploading}
        >
          Upload
        </button>
      </div>
    </div>
  );
}

export default Upload;
