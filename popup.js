browser.runtime.onMessage.addListener((request, sender, sendResponse) => {
    const status = document.getElementById('status');
    if (request.action === "showPopupAlert") {
        // Message received from background script

        if (request.type && request.type === "error" &&
            request.code && request.code === "KALTURA_IFRAME_INACCESSIBLE") {
            status.innerHTML = "<div style='color:red;'>Error: Unable to access Kaltura iframe videos due to cross-origin restrictions.<br />" +
                "Right click the video /\ This Frame /\ Open Frame in New Tab. Then retry to set the speed.</div>";
        }
        else {
            status.textContent = request.message;
        }
    }
});

document.getElementById('applyButton').addEventListener('click', () => {
    const speed = document.getElementById('speedSelector').value;
    const status = document.getElementById('status');
    status.textContent = 'Applying...';

    browser.storage.local.set({ targetSpeed: parseFloat(speed) })
        .then(() => {

            // Get the currently active tab
            browser.tabs.query({ active: true, currentWindow: true })
                .then((tabs) => {
                    if (tabs.length === 0) {
                        status.textContent = 'Error: No active tab found.';
                        return;
                    }

                    // Execute the content script in the active tab
                    // This injects our function and calls it with the selected speed
                    //executeContentScript(tabId)
                    browser.scripting.executeScript({
                        target: { tabId: tabs[0].id },
                        files: ['content.js']
                    })
                        .then(() => {
                            status.textContent = `Speed set to ${speed}x!`;
                        })
                        .catch(error => {
                            status.textContent = 'Error: Failed to apply speed.';
                        });

                });
        });
});

