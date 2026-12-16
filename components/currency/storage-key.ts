export const COUNTRY_STORAGE_KEY = "diode.country";

/** Runs before first paint. See the .price rule in globals.css. */
export const pricePendingScript = `try{var c=localStorage.getItem("${COUNTRY_STORAGE_KEY}");if(c&&c!=="US")document.documentElement.setAttribute("data-price-pending",""),setTimeout(function(){document.documentElement.removeAttribute("data-price-pending")},5000)}catch(e){}`;
