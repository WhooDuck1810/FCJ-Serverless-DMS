import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MAX_FILES, MAX_FILE_SIZE } from "../../constant";
import { countDocuments, listDocuments } from "../../common/documents";
import { filesize } from "filesize";
import "./Home.css";

function Home(props) {
  const { user, setGenInfor, genInfor } = props;
  const navigate = useNavigate();

  const redirectPage = () => {
    navigate("/upload");
  };
  useEffect(() => {
    listDocuments()
      .then((docs) => setGenInfor(countDocuments(docs)))
      .catch(() => alert("Error occured while load the documents"));
  }, [setGenInfor]);

  return (
    <div className="upload-body">
      <div className="title content-header">Home</div>
      <div className="content-body">
        <button
          type="button"
          className="btn btn-gray text-normal"
          onClick={redirectPage}
        >
          <i className="fa-solid fa-upload icon-sm" aria-hidden="true"></i>
          &nbsp;Upload
        </button>
        <div className="update-content">
          <div className="infor-item">
            <label className="title text-line">
              Welcome <strong>{user.username}</strong> to FCJ Document
              Management System
            </label>
            <br />
          </div>
          <div className="infor-item">
            <label className="text-normal text-line text-black">
              Used Storage
            </label>
            <br />
            <span className="text-normal text-line">
              {filesize(genInfor.size, { base: 1, standard: "jedec" })}
            </span>
          </div>
          <div className="infor-item">
            <label className="text-normal text-line text-black">
              Amount of Files
            </label>
            <br />
            <span className="text-normal text-line">
              {genInfor.amount > 0 ? genInfor.amount + " files" : 0 + " file"}
            </span>
          </div>
          <div className="infor-item">
            <label className="text-normal text-line text-black">
              For demonstration purposes, we only support:
              <br />
              <span className="text-gray">
                - Max amount of files / 1 upload: <strong>{MAX_FILES}</strong>
                <br />- Max size of a file:{" "}
                <strong>
                  {filesize(MAX_FILE_SIZE, { base: 1, standard: "jedec" })}
                </strong>
              </span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
