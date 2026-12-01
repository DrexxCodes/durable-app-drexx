import { useContext, useMemo, useState } from "react";
import { GlobalState } from "@/Data/Context";

/** First word of a network name, lower-cased: "MTN" -> "mtn". Same key the old picker used to match categories. */
const keyOf = network => network?.name?.split(" ")?.[0]?.toLowerCase();

/**
 * Category tile label inside its network group: the network word is redundant there, so
 * "MTN_XTRA" / "MTN XTRA" -> "XTRA". Falls back to the full name if nothing is left.
 */
const labelOf = (id, name, networkName) => {
  const base = String(name || id).replace(/_+/g, " ").trim();
  const word = String(networkName || "").split(" ")[0].toUpperCase();
  if (word && base.toUpperCase().startsWith(`${word} `)) return base.slice(word.length + 1).trim() || base;
  return base;
};

/**
 * Two-step picker for the "buy data" dialog: choose the network first, then one of that network's categories.
 * Same contract as DataNetworkList: `state` is the selected categoryId, `setState(categoryId)` selects one,
 * `filterBy` (uppercase network word from number validation) narrows what is offered.
 * Picking a different network clears the category (`setState("")`); a network with a single category selects it.
 */
export default function GroupedDataNetworkList({ state, setState, filterBy }) {
  const { data, network } = useContext(GlobalState);
  const [picked, setPicked] = useState(null); // key of the network tile the user tapped

  const groups = useMemo(() => {
    const names = {};
    data?.dataToBuy?.forEach(item => {
      const cat = item?.category;
      if (cat?.categoryId && !names[cat.categoryId]) names[cat.categoryId] = cat.name;
    });

    const byNetwork = new Map();
    Object.keys(names)
      .filter(id => !filterBy || id.includes(filterBy))
      .sort()
      .reverse() // same order the flat picker had
      .forEach(id => {
        const net = network?.data?.find(n => {
          const key = keyOf(n);
          return key && id.toLowerCase().includes(key);
        });
        if (!net) return; // no matching network logo: skipped, as before
        if (!byNetwork.has(net.name)) byNetwork.set(net.name, { key: net.name, network: net, categories: [] });
        byNetwork.get(net.name).categories.push({ id, label: labelOf(id, names[id], net.name) });
      });
    return [...byNetwork.values()];
  }, [data?.dataToBuy, network?.data, filterBy]);

  // The selected category decides the network (e.g. when a row of the data list was tapped);
  // otherwise whatever tile was tapped; otherwise the only network there is.
  const active =
    groups.find(g => g.categories.some(c => c.id === state)) ||
    groups.find(g => g.key === picked) ||
    (groups.length === 1 ? groups[0] : null);

  const selectedCategory = active?.categories.find(c => c.id === state);

  const chooseNetwork = group => {
    setPicked(group.key);
    if (active?.key === group.key) return;
    setState(group.categories.length === 1 ? group.categories[0].id : "");
  };

  return (
    <>
      <div className="mb-4">
        <label htmlFor="network-picker">Network</label>
        <div id="network-picker" className="network-grid is-compact" role="radiogroup" aria-label="Network">
          {groups.map(group => {
            const isActive = active?.key === group.key;
            return (
              <button
                key={group.key}
                type="button"
                role="radio"
                aria-checked={isActive}
                className={`network-option${isActive ? " active" : ""}`}
                onClick={() => chooseNetwork(group)}>
                <span className="network-logo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={group.network?.image?.url} alt="" loading="lazy" decoding="async" />
                </span>
                <span className="network-label">{group.network?.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {active && (
        <p className="selection-summary" role="status" aria-live="polite">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={active.network?.image?.url} alt="" />
          <span>
            Selected: <strong>{active.network?.name}</strong>
            {selectedCategory ? (
              <>
                {" · "}
                <strong>{selectedCategory.label}</strong>
              </>
            ) : (
              <span className="selection-hint"> · now choose a category</span>
            )}
          </span>
        </p>
      )}

      {active && (
        <div className="mb-4">
          <label htmlFor="category-picker">Category</label>
          <div id="category-picker" className="category-grid" role="radiogroup" aria-label={`${active.network?.name} category`}>
            {active.categories.map(cat => (
              <button
                key={cat.id}
                type="button"
                role="radio"
                aria-checked={state === cat.id}
                className={`category-option${state === cat.id ? " active" : ""}`}
                onClick={() => setState(cat.id)}>
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
