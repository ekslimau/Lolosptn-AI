export const THEME_KEY = "lolosptn:theme";

/**
 * Jalan di <head> sebelum cat pertama: pilihan tersimpan menang, selain itu ikut sistem.
 * shortcut: pergantian tema sistem saat halaman terbuka baru terbaca setelah muat ulang.
 */
export const THEME_SCRIPT = `(function(){var t;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("data-theme",t)})()`;
