package com.theornerymaker.mealplanner;

import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Hands text shared to the app (a recipe page's link from the browser's Share menu) to the
 * web app as a "shared" event (src/lib/native.ts onSharedText). The event is kept until the
 * web app listens, so a link that opens the app from cold isn't lost.
 */
@CapacitorPlugin(name = "ShareTarget")
public class ShareTargetPlugin extends Plugin {

    @Override
    public void load() {
        handle(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        handle(intent);
    }

    private void handle(Intent intent) {
        if (intent == null || !Intent.ACTION_SEND.equals(intent.getAction())) return;
        String text = intent.getStringExtra(Intent.EXTRA_TEXT);
        if (text == null || text.isEmpty()) return;
        String subject = intent.getStringExtra(Intent.EXTRA_SUBJECT);
        // Handle each share once, even if the app is rebuilt (rotation, theme change).
        intent.setAction(Intent.ACTION_MAIN);
        JSObject data = new JSObject();
        data.put("text", subject != null && !text.contains(subject) ? subject + " " + text : text);
        notifyListeners("shared", data, true);
    }
}
