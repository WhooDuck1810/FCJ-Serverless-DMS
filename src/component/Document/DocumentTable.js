import React from "react";
import { downloadFile, formatDate } from "../../common/documents";
import { filesize } from "filesize";

function DocumentTable(props) {
  const { data, mod, message, deleteList, checkedDoc, navigateToDetailPage } =
    props;
  return (
    <div className="pt-3">
      <div className="table-title">
        <div className="row-custome text-normal text-black pt-70 pb-70">
          <div className="col-11 row-custome">
            <div className="col-4">Title</div>
            <div className="col-2 bleft">Modified</div>
            <div className="col-2 bleft">Type</div>
            <div className="col-1 bleft">Size</div>
            <div className="col bleft">Tag</div>
          </div>
        </div>
      </div>
      <div className="document-table">
        {data.length !== 0 &&
          data.map((item) => (
            <div
              className="row-custome table-body text-normal pt-25 pb-25 mt-2"
              key={item.id}
            >
              <div
                className="col-11 row-custome"
                onClick={() => navigateToDetailPage(item)}
              >
                <div className="col-4 hidden-long">
                  <input
                    className={mod !== 1 ? "non-active" : ""}
                    type="checkbox"
                    style={{ width: "10%" }}
                    aria-label={`Select ${item.file}`}
                    onChange={(event) => checkedDoc(item, event)}
                    checked={deleteList.some((doc) => doc.id === item.id)}
                  />
                  {item.file}
                </div>
                <div className="col-2">{formatDate(item.updatedAt)}</div>
                <div className="col-2 hidden-long">{item.type}</div>
                <div className="col-1">{filesize(item.size, { base: 1, standard: "jedec" })}</div>
                <div className="col-3 hidden-long">{item.tag}</div>
              </div>
              <div className="col">
                <div className="col down-icon">
                  <i
                    className="fa-sharp fa-solid fa-circle-down"
                    role="button"
                    aria-label={`Download ${item.file}`}
                    onClick={() => downloadFile(item)}
                  ></i>
                </div>
              </div>
            </div>
          ))}
        {data.length === 0 && (
          <div className="text-normal" style={{ textAlign: "center" }}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
}

export default DocumentTable;
