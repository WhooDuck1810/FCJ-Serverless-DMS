import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { downloadFile, formatDate, getDocument } from "../../common/documents";
import { filesize } from "filesize";

import "../Profile/MyProfile.css";

function DocumentDetail(props) {
  const { id } = useParams();
  const [docItem, setDocItem] = useState(null);
  const [message, setMessage] = useState("Loading...");
  const navigate = useNavigate();
  const { username } = props;

  // Load by id, so that the page also works when it is opened directly
  useEffect(() => {
    getDocument(id)
      .then(setDocItem)
      .catch(() => {}) // also when the document belongs to somebody else
      .finally(() => setMessage("File not found"));
  }, [id]);

  const backPage = () => {
    navigate("/document");
  };

  return (
    <div className="upload-body">
      <div className="title content-header">Document Detail</div>
      <div className="content-body">
        {!docItem && (
          <div className="text-normal" style={{ textAlign: "center" }}>
            {message}
          </div>
        )}
        {docItem && (
          <>
            <button
              type="button"
              className="btn btn-outline-secondary btn-gray text-normal"
              onClick={() => downloadFile(docItem)}
            >
              <i className="fa-solid fa-download icon-sm" aria-hidden="true"></i>
              &nbsp;Download
            </button>
            <div className="profile-detail">
              <div className="col-50" style={{ borderRight: "1px solid #00ABD0" }}>
                <div className="infor-item">
                  <label className="text-normal text-line text-black">Owner</label>
                  <br />
                  <span className="text-normal text-line">{username}</span>
                </div>
                <div className="infor-item">
                  <label className="text-normal text-line text-black">Name</label>
                  <br />
                  <span className="text-normal text-line">{docItem.file}</span>
                </div>
                <div className="infor-item">
                  <label className="text-normal text-line text-black">
                    Last modified
                  </label>
                  <br />
                  <span className="text-normal text-line">{formatDate(docItem.updatedAt)}</span>
                </div>
                <div className="infor-item">
                  <label className="text-normal text-line text-black">Size</label>
                  <br />
                  <span className="text-normal text-line">{filesize(docItem.size, { base: 1, standard: "jedec" })}</span>
                </div>
                <div className="infor-item">
                  <label className="text-normal text-line text-black">Type</label>
                  <br />
                  <span className="text-normal text-line">
                    {docItem.type ? docItem.type : "－"}
                  </span>
                </div>
              </div>
              <div className="col-50" style={{ paddingLeft: "2%" }}>
                <div className="infor-item">
                  <label className="text-normal text-line text-black">Tag</label>
                  <br />
                  <span className="text-normal text-line">
                    {docItem.tag ? docItem.tag : "－"}
                  </span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
      <div className="content-footer">
        <button
          type="button"
          className="btn btn-cancel text-normal"
          onClick={backPage}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

export default DocumentDetail;
