import React, { useState } from "react";
import { Buttons } from "@/Utils";
import EndpointsCard from "./EndpointsCard";
import KeyRow from "./KeyRow";
import WebhookCard from "./WebhookCard";

/** API keys, webhook and base URLs for the signed-in user. */
const ApiAccessPanel = ({ doc, privilege, generate, refresh }) => {
	const [loading, setLoading] = useState(false);

	return (
		<div>
			{doc ? (
				<>
					<KeyRow
						label="Live key"
						hint="Real orders, real money. Keep it secret."
						value={doc?.live_key}
					/>
					<KeyRow
						label="Test key"
						hint="Sandbox only, spends test money"
						value={doc?.test_key}
					/>
					<WebhookCard webhook={doc?.webhook} refresh={refresh} />
					<EndpointsCard privilege={privilege} />
				</>
			) : (
				<p>You have not generated an API key yet, generate one below.</p>
			)}
			<Buttons
				title={doc ? "Generate new keys" : "Generate API keys"}
				css="btn-primary1 text-capitalize p-3 px-md-5"
				width="w-auto ms-auto"
				style={{ borderRadius: "30px" }}
				loading={loading}
				onClick={async () => {
					if (
						doc &&
						!window.confirm(
							"Generating new keys replaces BOTH your live and test keys. Anything using the old keys will stop working. Continue?"
						)
					)
						return;
					setLoading(true);
					await generate("post");
					setLoading(false);
				}}
			/>
		</div>
	);
};

export default ApiAccessPanel;
