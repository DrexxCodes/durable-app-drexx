import React, { useContext, useEffect } from "react";
import { GlobalState } from "@/Data/Context";
import Container from "@/components/ui/Container";
import { ProductList } from "@/features/Dashboard";
import ApiAccessPanel from "@/features/ApiAccess";
import { DOCS_URL } from "@/constants/apiAccess";

const Developer = () => {
	let { setStateName, documentation, manageDocumentation, auth } =
		useContext(GlobalState);

	useEffect(() => {
		setStateName("Developer");
		manageDocumentation();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<>
			<div className="bg-white aboutScreen">
				<Container className="py-5">
					<div className="py-3">
						<a
							target={"_blank"}
							rel="noreferrer"
							className="btn-primary1 text-capitalize p-3 px-md-5 text-decoration-none"
							style={{ borderRadius: "30px" }}
							href={DOCS_URL}>
							<span className="text nav-text text-capitalize">
								API Documentation Page
							</span>
						</a>
						<div className="py-5">
							<ApiAccessPanel
								doc={documentation?.doc}
								privilege={auth?.user?.privilege}
								generate={manageDocumentation}
								refresh={() => manageDocumentation()}
							/>
						</div>
					</div>
					<ProductList />
				</Container>
			</div>
		</>
	);
};

export default Developer;
