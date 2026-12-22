import { useCallback, useContext, useEffect, useState } from "react";
import axios from "axios";
import { GlobalState } from "@/Data/Context";

/**
 * Social media services on sale. The super admin can switch the product off, in which case
 * `enabled` is false and the tile is hidden everywhere.
 */
export default function useSocialCatalog() {
	const { auth } = useContext(GlobalState);
	const userId = auth?.user?._id;
	const [state, setState] = useState({ loading: true, enabled: false, services: [], error: "" });

	const load = useCallback(async () => {
		if (!userId) return;
		try {
			const res = await axios.get("/api/v1/socials");
			setState({ loading: false, error: "", ...res.data.data });
		} catch (err) {
			setState(s => ({
				...s,
				loading: false,
				error: err?.response?.data?.error?.[0]?.msg || "Could not load services. Check your connection and retry.",
			}));
		}
	}, [userId]);

	useEffect(() => {
		load();
	}, [load]);

	return { ...state, reload: load };
}
