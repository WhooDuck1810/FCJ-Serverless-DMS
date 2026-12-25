import React, { useCallback, useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  countDocuments,
  deleteDocument,
  listDocuments,
} from "../../common/documents";
import DocumentTable from "./DocumentTable";
import SearchResultTable from "./SearchResultTable";

// import "./MyProfile.css";

function Document(props) {
  const { setGenInfor } = props;
  const [docs, setDocs] = useState([]);
  const [message, setMessage] = useState("Loading...");
  const [mod, setMod] = useState(0); // different 1 is normal mod, 1 is selecting mod
  const [deleteList, setDeleteList] = useState([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();
  const deleteEl = useRef(null);
  const selectEl = useRef(null);
  const [keyword, setKeyword] = useState("");
  const [attribute, setAttribute] = useState("file");

  const loadDocs = useCallback(async () => {
    try {
      const result = await listDocuments();
      setDocs(result);
      setGenInfor(countDocuments(result));
      setMessage("No file exists");
    } catch {
      setMessage("Error occured while load the documents");
    }
  }, [setGenInfor]);

  useEffect(() => {
    loadDocs();
  }, [loadDocs]);

  const redirectPage = () => {
    navigate("/upload");
  };

  // Search document follow attribute. All documents are already here, so there
  // is no need to ask the server again.
  const searchKey = keyword.trim().toLowerCase();
  const searchResult = docs.filter((doc) =>
    (doc[attribute] || "").toLowerCase().includes(searchKey)
  );

  useEffect(() => {
    if (mod === 1) {
      selectEl.current.classList.toggle("non-active");
      deleteEl.current.classList.remove("non-active");
    }
    if (mod === 2) {
      deleteEl.current.classList.toggle("non-active");
      selectEl.current.classList.remove("non-active");
    }
  }, [mod]);

  const checkedDoc = (doc, event) => {
    const isChecked = event.target.checked;
    setDeleteList((list) =>
      isChecked ? [...list, doc] : list.filter((item) => item.id !== doc.id)
    );
  };

  const navigateToDetailPage = (doc) => {
    if (mod === 1) return;
    navigate(`detail/${doc.id}`);
  };

  const finishSelecting = () => {
    setDeleteList([]);
    setMod(2);
  };

  const deleteDocs = async (e) => {
    e.preventDefault();
    if (
      deleteList.length !== 0 &&
      window.confirm("Are you sure you wish to delete that files?")
    ) {
      await onConfirm();
    }
  };

  const onConfirm = async () => {
    setIsDeleting(true);
    try {
      for (const doc of deleteList) {
        await deleteDocument(doc);
      }
    } catch {
      alert("Error occured while delete the documents");
    }
    await loadDocs();
    setIsDeleting(false);
    finishSelecting();
  };
  return (
    <div className="upload-body">
      <div className="title content-header">My Document</div>
      <div className="content-body">
        {/* <div className="home-header"> */}
        <div className="row" ref={selectEl}>
          <div className="col">
            <input
              className="text-normal"
              placeholder="Search..."
              onChange={(e) => setKeyword(e.target.value)}
              value={keyword}
            ></input>
            <i
              className="fa-solid fa-magnifying-glass"
              style={{ width: "10%" }}
            ></i>
            <div className="row pt-2">
              <div className="col-5">
                <div className="attribute-item">
                  <input
                    className="check-input"
                    type="radio"
                    name="flexRadioDefault"
                    id="file"
                    value="Name"
                    defaultChecked
                    onChange={(e) => setAttribute(e.target.id)}
                  />
                  &nbsp;&nbsp;
                  <label className="text-normal" htmlFor="file">Name</label>
                </div>
                <div className="attribute-item">
                  <input
                    className="check-input"
                    type="radio"
                    name="flexRadioDefault"
                    id="type"
                    value="Type"
                    onChange={(e) => setAttribute(e.target.id)}
                  />
                  &nbsp;&nbsp;
                  <label className="text-normal" htmlFor="type">Type</label>
                </div>
              </div>
              <div className="col-5">
                <div className="attribute-item">
                  <input
                    className="check-input"
                    type="radio"
                    name="flexRadioDefault"
                    id="tag"
                    value="Tag"
                    onChange={(e) => setAttribute(e.target.id)}
                  />
                  &nbsp;&nbsp;
                  <label className="text-normal" htmlFor="tag">Tag</label>
                </div>
              </div>
            </div>
          </div>
          <div className="col" style={{ textAlign: "right" }}>
            <button
              type="button"
              className="btn btn-gray text-normal"
              onClick={redirectPage}
            >
              <i className="fa-solid fa-upload icon-sm" aria-hidden="true"></i>
              &nbsp;Upload
            </button>
            &nbsp;&nbsp;
            <button
              type="button"
              className="btn btn-outline-secondary btn-gray text-normal"
              onClick={() => setMod(1)}
            >
              <i className="fa-solid fa-arrow-pointer"></i>
              &nbsp;Select
            </button>
          </div>
        </div>
        {/* </div> */}
        <div className="mod-delete non-active" ref={deleteEl}>
          <button
            type="button"
            className="btn btn-outline-secondary btn-gray text-normal"
            onClick={deleteDocs}
            disabled={isDeleting}
          >
            <i className="fa-solid fa-trash"></i>
            &nbsp;Delete
          </button>
          &nbsp;&nbsp;
          <button
            type="button"
            className="btn btn-outline-secondary btn-gray text-normal"
            onClick={finishSelecting}
            disabled={isDeleting}
          >
            <i className="fa-sharp fa-regular fa-circle-check"></i>
            &nbsp;Done
          </button>
        </div>
        {!searchKey && (
          <DocumentTable
            data={docs}
            mod={mod}
            message={message}
            deleteList={deleteList}
            checkedDoc={checkedDoc}
            navigateToDetailPage={navigateToDetailPage}
          ></DocumentTable>
        )}
        {searchKey && (
          <SearchResultTable
            data={searchResult}
            mod={mod}
            message="Files not found"
            deleteList={deleteList}
            checkedDoc={checkedDoc}
            navigateToDetailPage={navigateToDetailPage}
          ></SearchResultTable>
        )}
      </div>
    </div>
  );
}

export default Document;
