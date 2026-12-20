import React from "react";
import {
	DOCS_URL,
	GATEWAY_URL,
	RATE_NOTE,
	SANDBOX_URL,
} from "@/constants/apiAccess";
import { useCopy } from "@/hooks/useApiAccess";

const UrlLine = ({ label, url }) => {
	const copy = useCopy();
	return (
		<div className="d-flex flex-wrap align-items-center gap-2 mb-2">
			<span className="fw-bold" style={{ minWidth: 70 }}>
				{label}
			</span>
			<code className="text-break">{url}</code>
			<button
				type="button"
				className="btn btn-sm btn-outline-secondary ms-md-auto"
				onClick={() => copy(url, `${label} URL`)}>
				Copy
			</button>
		</div>
	);
};

/** Base URLs and the rate tier the user is on. The endpoint list lives on the docs site. */
const EndpointsCard = ({ privilege }) => (
	<div className="list-group-item-light py-3 px-3 mb-3">
		<p className="fw-bold mb-2">Base URLs</p>
		<UrlLine label="Live" url={GATEWAY_URL} />
		<UrlLine label="Sandbox" url={SANDBOX_URL} />
		<small className="text-muted d-block mt-2 mb-3">
			Send <code>Authorization: Token &lt;key&gt;</code>. The live URL only
			accepts your <code>sk_live_</code> key and the sandbox only your{" "}
			<code>sk_test_</code> key. Sandbox orders use a test wallet and never
			spend real money. Send your own <code>reference</code> with every order:
			repeating it within 24 hours returns the original order instead of
			charging again. Network ids: 1 MTN, 2 GLO, 3 9MOBILE, 4 AIRTEL.
		</small>
		<p className="mb-2">
			{privilege === "reseller" ? RATE_NOTE.reseller : RATE_NOTE.default}
		</p>
		<small className="text-muted d-block">
			Every endpoint, request example and the live playground are at{" "}
			<a href={DOCS_URL} target="_blank" rel="noreferrer">
				docs.durabletelecom.com
			</a>
			.
		</small>
	</div>
);

export default EndpointsCard;
