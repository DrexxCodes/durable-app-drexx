import React, { useEffect, useState } from "react";
import { Buttons } from "@/Utils";
import { useWebhook } from "@/hooks/useApiAccess";

/** Where we POST the result of each API order. */
const WebhookCard = ({ webhook, refresh }) => {
	const [url, setUrl] = useState("");
	const { saving, save, remove } = useWebhook(refresh);

	useEffect(() => setUrl(webhook || ""), [webhook]);

	return (
		<div className="list-group-item-light py-3 px-3 mb-3">
			<p className="fw-bold mb-1">Webhook URL</p>
			<small className="text-muted d-block mb-3">
				We send the final result of every API order here. It must be a public
				https address. Each call carries an <code>x-webhook-signature</code>{" "}
				header: the HMAC-SHA512 of the JSON body, signed with your live key.
			</small>
			<input
				type="url"
				className="form-control mb-3"
				placeholder="https://yourapp.com/durable/webhook"
				value={url}
				onChange={e => setUrl(e.target.value)}
			/>
			<div className="d-flex gap-2 justify-content-end">
				{webhook ? (
					<Buttons
						title="Remove"
						css="btn-outline-danger text-capitalize px-4"
						width="w-auto"
						loading={saving}
						onClick={remove}
					/>
				) : null}
				<Buttons
					title="Save webhook"
					css="btn-primary1 text-capitalize px-4"
					width="w-auto"
					loading={saving}
					disabled={!url.trim() || url.trim() === webhook}
					onClick={() => save(url.trim())}
				/>
			</div>
		</div>
	);
};

export default WebhookCard;
