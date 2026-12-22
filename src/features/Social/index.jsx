import React, { useCallback, useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { getWalletBalance } from "@/Data/Actions/GeneralAction";
import Container from "@/components/ui/Container";
import { GlobalState } from "@/Data/Context";
import { toErrorList } from "@/lib/requestError";
import useSocialCatalog from "./useSocialCatalog";

const STATUS = {
	200: { label: "Successful", css: "bg-success" },
	300: { label: "Failed, refunded", css: "bg-danger" },
	400: { label: "Pending", css: "bg-warning text-dark" },
};

const SocialMedia = () => {
	const { setStateName, wallet, numberWithCommas, returnErrors } = useContext(GlobalState);
	const dispatch = useDispatch();
	const catalog = useSocialCatalog();

	const [platform, setPlatform] = useState("");
	const [serviceId, setServiceId] = useState("");
	const [link, setLink] = useState("");
	const [quantity, setQuantity] = useState("");
	const [pin, setPin] = useState("");
	const [confirming, setConfirming] = useState(false);
	const [sending, setSending] = useState(false);
	const [done, setDone] = useState("");

	const [orders, setOrders] = useState(null);
	const [limit, setLimit] = useState(10);
	const [total, setTotal] = useState(0);
	const [checking, setChecking] = useState("");

	useEffect(() => {
		setStateName("social media");
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const loadOrders = useCallback(async () => {
		try {
			const res = await axios.get("/api/v1/socials/orders", { params: { limit } });
			setOrders(res.data.data);
			setTotal(res.data.paginate?.total || 0);
		} catch {
			setOrders(o => o || []);
		}
	}, [limit]);

	useEffect(() => {
		loadOrders();
	}, [loadOrders]);

	const platforms = useMemo(() => [...new Set(catalog.services.map(s => s.platform))], [catalog.services]);
	const current = platform || platforms[0] || "";
	const services = catalog.services.filter(s => s.platform === current);
	const service = services.find(s => s._id === serviceId);
	const qty = Number(quantity);
	const price = service && qty > 0 ? Math.round(((service.unitPrice * qty) / service.priceUnit) * 100) / 100 : 0;
	const money = v => `₦${numberWithCommas(Number(v || 0).toFixed(2))}`;
	const needsPin = !!wallet?.balance?.wallet_pin;

	const fail = (msg, param) => returnErrors({ error: [{ msg, param }] });

	const review = e => {
		e.preventDefault();
		if (!service) return fail("Choose a service", "serviceId");
		if (!/^https?:\/\/\S+\.\S+/i.test(link.trim()))
			return fail("Enter the full profile or post link, starting with https://", "link");
		if (!Number.isInteger(qty) || qty < service.minQuantity || qty > service.maxQuantity)
			return fail(
				`Quantity must be between ${numberWithCommas(service.minQuantity)} and ${numberWithCommas(service.maxQuantity)}`,
				"quantity"
			);
		setDone("");
		setConfirming(true);
	};

	const buy = async e => {
		e.preventDefault();
		if (needsPin && pin.length !== 4) return fail("Enter your 4-digit transaction pin", "wallet_pin");
		setSending(true);
		const started = Date.now();
		try {
			const res = await axios.post(
				"/api/v1/socials/buy",
				{ serviceId: service._id, link: link.trim(), quantity: qty, pin },
				{ timeout: 45000 }
			);
			setDone(res.data.msg);
			setLink("");
			setQuantity("");
			setConfirming(false);
		} catch (err) {
			returnErrors({ error: toErrorList(err, { purchase: true, elapsedMs: Date.now() - started }) });
		}
		setPin("");
		setSending(false);
		dispatch(getWalletBalance());
		loadOrders();
	};

	const check = async order => {
		setChecking(order._id);
		try {
			const res = await axios.get(`/api/v1/socials/orders/${order._id}`);
			setOrders(list => list.map(o => (o._id === order._id ? res.data.data : o)));
			dispatch(getWalletBalance());
		} catch (err) {
			returnErrors({ error: toErrorList(err) });
		}
		setChecking("");
	};

	return (
		<div className="page-section">
			<Container>
				<div className="row g-4">
					<div className="col-12 col-lg-5">
						<p className="page-lead">Grow your followers, likes and views.</p>
						{done && <div className="alert alert-success">{done}</div>}
						{catalog.loading ? (
							<p className="text-muted">Loading services...</p>
						) : catalog.error ? (
							<div className="alert alert-danger">
								<p className="mb-2">{catalog.error}</p>
								<button type="button" className="btn btn-sm btn-outline-danger" onClick={catalog.reload}>
									Retry
								</button>
							</div>
						) : !catalog.enabled || !catalog.services.length ? (
							<div className="alert alert-secondary">Social media services are not available right now.</div>
						) : confirming && service ? (
							<form onSubmit={buy}>
								<Row label="Service" value={service.name} />
								<Row label="Link" value={link.trim()} />
								<Row label="Quantity" value={numberWithCommas(qty)} />
								<Row label="You pay" value={money(price)} />
								{needsPin && (
									<div className="my-3">
										<label htmlFor="social-pin" className="form-label">
											Transaction pin
										</label>
										<input
											id="social-pin"
											type="password"
											inputMode="numeric"
											autoComplete="off"
											maxLength={4}
											className="form-control py-3"
											value={pin}
											onChange={e => setPin(e.target.value.replace(/\D/g, ""))}
										/>
									</div>
								)}
								<div className="d-flex gap-2 mt-4">
									<button
										type="button"
										className="btn btn-outline-primary1 py-3 px-4"
										onClick={() => setConfirming(false)}
										disabled={sending}>
										Back
									</button>
									<button type="submit" className="btn btn-primary1 py-3 flex-grow-1" disabled={sending}>
										{sending ? "Placing order..." : `Pay ${money(price)}`}
									</button>
								</div>
							</form>
						) : (
							<form onSubmit={review}>
								<div className="mb-3">
									<label htmlFor="social-platform" className="form-label">
										Platform
									</label>
									<select
										id="social-platform"
										className="form-select py-3"
										value={current}
										onChange={e => {
											setPlatform(e.target.value);
											setServiceId("");
										}}>
										{platforms.map(p => (
											<option key={p}>{p}</option>
										))}
									</select>
								</div>
								<div className="mb-3">
									<label htmlFor="social-service" className="form-label">
										Service
									</label>
									<select
										id="social-service"
										className="form-select py-3"
										value={serviceId}
										onChange={e => setServiceId(e.target.value)}>
										<option value="">Choose a service</option>
										{services.map(s => (
											<option key={s._id} value={s._id}>
												{s.name} (₦
												{numberWithCommas(s.unitPrice)} per {numberWithCommas(s.priceUnit)})
											</option>
										))}
									</select>
									{service?.description && <small className="text-muted" style={{ whiteSpace: "pre-line" }}>{service.description}</small>}
								</div>
								<div className="mb-3">
									<label htmlFor="social-link" className="form-label">
										Profile or post link
									</label>
									<input
										id="social-link"
										type="url"
										className="form-control py-3"
										placeholder="https://instagram.com/yourname"
										value={link}
										onChange={e => setLink(e.target.value)}
									/>
									<small className="text-muted">The account or post must be public.</small>
								</div>
								<div className="mb-3">
									<label htmlFor="social-quantity" className="form-label">
										Quantity
									</label>
									<input
										id="social-quantity"
										type="number"
										inputMode="numeric"
										className="form-control py-3"
										value={quantity}
										onChange={e => setQuantity(e.target.value)}
									/>
									{service && (
										<small className="text-muted">
											Between {numberWithCommas(service.minQuantity)} and {numberWithCommas(service.maxQuantity)}
										</small>
									)}
								</div>
								{price > 0 && <Row label="Price" value={money(price)} />}
								<button type="submit" className="btn btn-primary1 py-3 w-100 mt-3">
									Continue
								</button>
							</form>
						)}
					</div>

					<div className="col-12 col-lg-7">
						<h5 className="Lexend mb-3">Your orders</h5>
						{orders === null ? (
							<p className="text-muted">Loading orders...</p>
						) : !orders.length ? (
							<p className="text-muted">No orders yet.</p>
						) : (
							<>
								{orders.map(o => (
									<div key={o._id} className="border rounded-3 p-3 mb-2">
										<div className="d-flex justify-content-between gap-2">
											<strong>
												{o.service} × {numberWithCommas(o.quantity)}
											</strong>
											<span className={`badge align-self-start ${STATUS[o.code]?.css || "bg-secondary"}`}>
												{STATUS[o.code]?.label || o.message}
											</span>
										</div>
										<div className="small text-muted text-break">{o.link}</div>
										<div className="small d-flex justify-content-between mt-1">
											<span>
												{money(o.amount)} · {new Date(o.createdAt).toLocaleString("en-NG")}
											</span>
											{o.code !== 300 && (
												<button
													type="button"
													className="btn btn-link btn-sm p-0"
													onClick={() => check(o)}
													disabled={checking === o._id}>
													{checking === o._id ? "Checking..." : "Check progress"}
												</button>
											)}
										</div>
										{o.order && (
											<div className="small mt-1">
												Delivery: {o.order.status}
												{o.order.remains !== undefined && ` · ${o.order.remains} remaining`}
											</div>
										)}
									</div>
								))}
								{total > orders.length && limit < 50 && (
									<button
										type="button"
										className="btn btn-outline-primary1 w-100"
										onClick={() => setLimit(l => Math.min(50, l + 10))}>
										Load more
									</button>
								)}
							</>
						)}
					</div>
				</div>
			</Container>
		</div>
	);
};

const Row = ({ label, value }) => (
	<p className="d-flex justify-content-between gap-3 border-bottom py-1">
		<span>{label}:</span>
		<span className="Lexend text-end text-break">{value}</span>
	</p>
);

export default SocialMedia;
