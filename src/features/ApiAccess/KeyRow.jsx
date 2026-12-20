import React, { useState } from "react";
import { useCopy } from "@/hooks/useApiAccess";

/** One API key: hidden by default, show/hide and copy. */
const KeyRow = ({ label, hint, value }) => {
	const [show, setShow] = useState(false);
	const copy = useCopy();

	return (
		<div className="list-group-item-light py-3 px-3 row mx-0 mb-3 align-items-center">
			<div className="col-md-3 mb-2 mb-md-0">
				<p className="my-0 fw-bold">{label}</p>
				<small className="text-muted">{hint}</small>
			</div>
			<code
				className="col-md-6 mb-2 mb-md-0 text-break"
				style={{ fontSize: "0.95rem" }}>
				{value ? (show ? value : `${value.slice(0, 8)}${"•".repeat(24)}`) : "-"}
			</code>
			<div className="col-md-3 d-flex gap-2 justify-content-md-end">
				<button
					type="button"
					className="btn btn-sm btn-outline-secondary"
					disabled={!value}
					onClick={() => setShow(s => !s)}>
					{show ? "Hide" : "Show"}
				</button>
				<button
					type="button"
					className="btn btn-sm btn-outline-secondary"
					disabled={!value}
					onClick={() => copy(value, label)}>
					Copy
				</button>
			</div>
		</div>
	);
};

export default KeyRow;
