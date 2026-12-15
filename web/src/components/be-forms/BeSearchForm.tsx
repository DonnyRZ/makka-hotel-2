"use client"

import {useEffect} from "react";
import { usePathname } from 'next/navigation';
import '../../../public/styles/be-style.css';

export function BeSearchForm() {
    const pathname = usePathname();
    const loadSearchForm = (w: Window) => {
        const url = new URL(window.location.href);
        let beLang = 'en';

        if (url.pathname.includes('/uz')) {
            beLang = 'uz';
        } else if (url.pathname.includes('/ru')) {
            beLang = 'ru';
        } else if (url.pathname.includes('/id')) {
            beLang = 'id';
        }

        /* eslint-disable */
        // @ts-ignore
        !function(e,n){
            // @ts-ignore
            var t="bookingengine",o="integration",i=e[t]=e[t]||{},a=i[o]=i[o]||{},r="__cq",c="__loader",d="getElementsByTagName";
            if(n=n||[],a[r]=a[r]?a[r].concat(n):n,!a[c]){a[c]=!0; // @ts-ignore
                var l=e.document,g=l[d]("head")[0]||l[d]("body")[0];
                // @ts-ignore
                !function n(i){if(0!==i.length){var a=l.createElement("script");a.type="text/javascript",a.async=!0,a.src="https://"+i[0]+"/integration/loader.js",
                    a.onerror=a.onload=function(n,i){return function(){ // @ts-ignore
                        e[t]&&e[t][o]&&e[t][o].loaded||(g.removeChild(n),i())}}(a,(function(){n(i.slice(1,i.length))})),g.appendChild(a)}}(
                    ["uz-ibe.hopenapi.com", "ibe.hopenapi.com", "ibe.behopenapi.com"])}
        }(window, [
            ["setContext", "BE-INT-mecca-hotel_2026-12-10", beLang],
            ["embed", "search-form", {
                container: "be-search-form"
            }]
        ]);
        /* eslint-enable */
    }

    useEffect(() => {
        loadSearchForm(window);
    }, [pathname]);

    return (
        <div id="block-search">
            <div id="be-search-form" className="be-container">
                <a href="https://exely.com/" rel="nofollow" target="_blank">Hotel management software</a>
            </div>
        </div>
    );
}