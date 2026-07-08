// This file runs in the context of the page.

// This function is what performs the speed change.
function setVideoSpeedOnPage(speed) {

    let speedSet = false;

    // Get all video elements on the page
    let videos_doc = document.querySelectorAll('video');

    // Try to get the kaltura videos on moodle pages
    if (hasKalturaIframe()) {

        const iframe = getKalturaIframe();
        if (!iframe.contentDocument) {

            const kalturaError = new Error("kaltura iframe contentDocument not accessible.");
            kalturaError.code = "KALTURA_IFRAME_INACCESSIBLE";
            throw kalturaError;
        }

        const videos_iframe = iframe.contentDocument.querySelectorAll("video");
        videos_doc = Array.from(videos_doc).concat(Array.from(videos_iframe));
    }

    videos_doc.forEach(async (video) => {
        if (video) {
            try {
                video.playbackRate = speed;
                speedSet = true;
            } catch (e) {
                console.error("[Video Speed Controller] Error setting video speed:", e);
                const kalturaError = new Error("kaltura iframe contentDocument not accessible.");
                kalturaError.code = "VIDEO_SPEED_SET_ERROR";
                throw kalturaError;
            }
        }
    });

    return speedSet;
}

function hasKalturaIframe() {
    const iframe = Array.from(document.querySelectorAll('iframe')).find(el => {
        const cls = el.className || el.getAttribute('class') || '';
        return cls.toLowerCase().includes('kaltura');
    });
    return iframe !== null;
}

function getKalturaIframe() {
    const iframe = Array.from(document.querySelectorAll('iframe')).find(el => {
        const cls = el.className || el.getAttribute('class') || '';
        return cls.toLowerCase().includes('kaltura');
    });
    return iframe;
}

browser.runtime.onMessage.addListener((request, sender, sendResponse) => {

    console.log("Background script received message:", request);
});

browser.storage.local.get('targetSpeed')
    .then(result => {
        // Execute the function with the passed argument
        setVideoSpeedOnPage(result.targetSpeed);
    })
    .catch((error) => {
        browser.runtime.sendMessage({
            action: 'showAlert',
            message: error.message,
            code: error.code,
            type: "error"
        });
    });

