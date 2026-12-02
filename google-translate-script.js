/**
 * Robust Google Translate Script
 * -------------------------------------------------------------
 * Usage:
 * 1. Include this script in your HTML file
 * 2. Add a hidden div: <div id="google_translate_element" style="display:none"></div>
 * 3. Call `triggerGoogleTranslate('fr')` to switch languages.
 */

(function() {
    // 1. Load the Google Translate API
    function loadGoogleScript() {
        if (document.getElementById("google-translate-script")) return;

        const script = document.createElement("script");
        script.id = "google-translate-script";
        script.src = "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
        script.defer = true;
        document.body.appendChild(script);
    }

    // Load after 800ms to allow page render
    setTimeout(loadGoogleScript, 800);

    // 2. Initialize the Widget
    window.googleTranslateElementInit = function() {
        new google.translate.TranslateElement(
            {
                pageLanguage: "en",
                // Add all language codes you want to support here
                includedLanguages: "en,hi,mr,gu,bn,ta,te,ml,pa,kn,or,as,ne,ur,es,fr,de",
                autoDisplay: false,
            },
            "google_translate_element"
        );
    };

    // 3. The Robust Trigger Function
    window.triggerGoogleTranslate = function(lang) {
        const triggerChange = () => {
            const select = document.querySelector(".goog-te-combo");

            if (!select) {
                console.warn("Google Translate dropdown not found. Retrying...");
                setTimeout(triggerChange, 500); // Poll until found
                return;
            }

            // Helper: Set Cookies
            const setGoogTransCookie = (langCode) => {
                document.cookie = `googtrans=/en/${langCode}; path=/`;
                document.cookie = `googtrans=/en/${langCode}; path=/; domain=${window.location.hostname}`;
            };

            // Helper: Clear Cookies (Scorched Earth Policy)
            const clearGoogTransCookie = () => {
                const expires = "expires=Thu, 01 Jan 1970 00:00:00 UTC";
                document.cookie = `googtrans=; path=/; ${expires}`;
                document.cookie = `googtrans=; path=/; domain=${window.location.hostname}; ${expires}`;
                document.cookie = `googtrans=; path=/; domain=.${window.location.hostname}; ${expires}`;
            };

            if (lang === 'en') {
                // Case: PROPERLY RESETTING TO ORIGINAL/ENGLISH
               
                // 1. Aggressively clear all tracking cookies
                clearGoogTransCookie();

                // 2. Select 'en' in the dropdown to sync UI
                select.value = 'en';
                select.dispatchEvent(new Event("change"));

                // 3. Clear again after 100ms to catch any race-condition cookies
                setTimeout(clearGoogTransCookie, 100);

            } else {
                // Case: SWITCHING TO NEW LANGUAGE
               
                // 1. Set cookies so Google remembers
                setGoogTransCookie(lang);
               
                // 2. Force dropdown change
                select.value = lang;
                select.dispatchEvent(new Event("change"));

                // 3. RETRY MECHANISM (Fixes "First Click" Issue)
                setTimeout(() => {
                    if (select.value !== lang) {
                        console.log(`Retrying language set for ${lang}...`);
                        select.value = lang;
                        select.dispatchEvent(new Event("change"));
                    }
                }, 500);
            }
        };

        triggerChange();
    };
})();
