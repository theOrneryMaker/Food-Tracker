package com.theornerymaker.mealplanner;

import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Opens Android's Share menu with some text, such as a recipe (shareText in src/lib/native.ts).
 * Android's web view has no navigator.share, so the web app calls ShareOut.share() instead.
 */
@CapacitorPlugin(name = "ShareOut")
public class ShareOutPlugin extends Plugin {

    @PluginMethod
    public void share(PluginCall call) {
        String text = call.getString("text", "");
        String title = call.getString("title", "Recipe");
        Intent send = new Intent(Intent.ACTION_SEND);
        send.setType("text/plain");
        send.putExtra(Intent.EXTRA_SUBJECT, title);
        send.putExtra(Intent.EXTRA_TEXT, text);
        try {
            getActivity().startActivity(Intent.createChooser(send, "Share " + title));
            call.resolve(new JSObject());
        } catch (Exception e) {
            call.reject("Couldn't open sharing: " + e.getMessage());
        }
    }
}
