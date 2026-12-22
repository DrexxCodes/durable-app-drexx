"use client";

import { useContext, useEffect } from "react";
import { Provider } from "react-redux";
import { ToastContainer } from "react-toastify";
import axios from "axios";
import Store from "@/Data/Store";
import DataProvider, { GlobalState } from "@/Data/Context";
import { loadUser, expireSession } from "@/Data/Actions/AuthActions";
import { installSessionGuard } from "@/lib/session";
import { TOKEN } from "@/Data/Actions/ActionTypes";
import { SetAuthToken, SetDefaultHeaders } from "@/Data/Config";
import AppShell from "@/components/layout/AppShell";
import GlobalModals from "@/components/feedback/GlobalModals";
import PwaRegister from "@/components/pwa/PwaRegister";
import PullToRefresh from "@/components/pwa/PullToRefresh";
import Snow from "@/components/ui/Snow";
import DevCredit from "@/components/ui/DevCredit";
import "@/lib/pwa"; // starts listening for beforeinstallprompt immediately
import { installHttpLayer } from "@/lib/http";

// Same boot sequence as the old App.js (runs in the browser only).
SetDefaultHeaders();
if (localStorage.getItem(TOKEN)) SetAuthToken(localStorage.getItem(TOKEN));
axios.defaults.withCredentials = false;
installHttpLayer(axios); // de-duplicates identical in-flight GETs + short catalog cache
installSessionGuard(axios, {
  getToken: () => localStorage.getItem(TOKEN),
  onExpired: () => Store.dispatch(expireSession()),
});

function Shell({ children }) {
  const { auth } = useContext(GlobalState);

  return (
    <>
      <ToastContainer autoClose={false} position="top-right" />
      <PwaRegister />
      <PullToRefresh />
      <Snow />
      {auth?.user ? (
        <AppShell>{children}</AppShell>
      ) : (
        <div className="guest-shell">
          <div className="guest-body">{children}</div>
          <DevCredit className="guest-credit" />
        </div>
      )}
      <GlobalModals />
    </>
  );
}

export default function AppRoot({ children }) {
  useEffect(() => {
    Store.dispatch(loadUser());

    // keep tabs in step: a login / logout / token renewal in one reaches the others
    const onStorage = e => {
      if (e.key !== TOKEN) return;
      if (e.newValue) SetAuthToken(e.newValue);
      else if (Store.getState().auth?.user) Store.dispatch(expireSession());
    };
    window.addEventListener("storage", onStorage);
    const link =
      document.querySelector("link[rel~='icon']") ||
      document.head.appendChild(Object.assign(document.createElement("link"), { rel: "icon" }));
    if (process.env.REACT_APP_IMAGE_URL) link.href = process.env.REACT_APP_IMAGE_URL;
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return (
    <Provider store={Store}>
      <DataProvider>
        <Shell>{children}</Shell>
      </DataProvider>
    </Provider>
  );
}
