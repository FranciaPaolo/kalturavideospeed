// background.js

browser.runtime.onMessage.addListener((request, sender, sendResponse) => {

    if (request.action === "showAlert") {
        // Message received from content script.
        // Now, send this message to the popup.
        // The message is sent to all open extension pages (including the popup).
        browser.runtime.sendMessage({
          action: "showPopupAlert",
          message: request.message,
          code: request.code,
          type: request.type
        }).catch((error) => {
          // Catch error if the popup is closed or doesn't exist
          console.log("Error sending message to popup, it might be closed:", error);
        });
    }

});
