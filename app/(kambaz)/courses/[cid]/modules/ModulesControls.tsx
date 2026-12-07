
import ModuleEditor from "./ModuleEditor";
import { isFaculty, useAccountContext } from "../../../account/AccountContext";

export default function ModulesControls() {
  const { currentUser } = useAccountContext();
  return (
    <div id="wd-modules-controls" className="flex gap-2 mb-3">
      <button className="border rounded px-3 py-1 text-sm">Collapse All</button>
      <button className="border rounded px-3 py-1 text-sm">
        View Progress
      </button>
      <select
        defaultValue="publish-all"
        className="border rounded px-2 py-1 text-sm"
      >
        <option value="publish-all">Publish All</option>
      </select>
      {isFaculty(currentUser) && <ModuleEditor />}
    </div>
  );
}
