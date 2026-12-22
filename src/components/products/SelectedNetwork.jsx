import { useContext } from "react";
import { GlobalState } from "@/Data/Context";

/** "You selected: MTN", with the network's logo. Renders nothing until a network is chosen. */
export default function SelectedNetwork({ name }) {
  const { network } = useContext(GlobalState);
  if (!name) return null;
  const logo = network?.data?.find(item => item?.name === name)?.image?.url;

  return (
    <p className="selection-summary mt-2" role="status" aria-live="polite">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {logo && <img src={logo} alt="" />}
      <span>
        You selected: <strong>{name}</strong>
      </span>
    </p>
  );
}
