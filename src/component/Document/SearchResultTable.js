import React from "react";
import DocumentTable from "./DocumentTable";

// Search results are documents too, so they look the same as the full list
function SearchResultTable(props) {
  return <DocumentTable {...props} />;
}

export default SearchResultTable;
