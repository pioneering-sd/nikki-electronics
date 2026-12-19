"use client";

import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import Script from "next/script";
import { useConsent } from "./consent-store";

const gaId = process.env.NEXT_PUBLIC_GA_ID;
const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const vercel = process.env.NEXT_PUBLIC_VERCEL_ANALYTICS === "true";
const isId = (value: string | undefined): value is string => Boolean(value && /^[A-Za-z0-9-]+$/.test(value));

/** Nothing here reaches the page before the visitor agrees. */
export function Analytics() {
  const consent = useConsent();
  return (
    <>
      {consent?.analytics && vercel && <VercelAnalytics />}
      {consent?.analytics && isId(gaId) && (
        <>
          <Script id="ga-src" src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${gaId}");`}</Script>
        </>
      )}
      {consent?.marketing && isId(pixelId) && (
        <Script id="meta-pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");fbq("init","${pixelId}");fbq("track","PageView");`}</Script>
      )}
    </>
  );
}
