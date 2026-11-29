"use client";

import { useState } from "react";
import * as client from "./client";

export default function Connection() {
  const [status, setStatus] = useState("Click to read the connection status.");
  const readStatus = async () => {
    try {
      setStatus(JSON.stringify(await client.fetchStatus(), null, 2));
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Request failed");
    }
  };
  return (
    <div id="wd-lab6-connection">
      <h3 className="text-lg font-bold">MongoDB connection</h3>
      <button
        type="button"
        id="wd-lab6-status"
        className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
        onClick={readStatus}
      >
        Read connection status
      </button>
      <pre id="wd-lab6-status-output" className="mt-2 overflow-x-auto text-sm">
        {status}
      </pre>
      <hr className="my-4" />
    </div>
  );
}
