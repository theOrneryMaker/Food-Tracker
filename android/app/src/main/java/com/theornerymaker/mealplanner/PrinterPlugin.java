package com.theornerymaker.mealplanner;

import android.content.Context;
import android.graphics.Color;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.webkit.WebView;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Prints the app's page with Android's own print screen. Android's web view ignores
 * window.print(), so the web app calls Printer.print() instead (src/lib/native.ts).
 * The call finishes when the print screen closes, so the page can go back to normal.
 */
@CapacitorPlugin(name = "Printer")
public class PrinterPlugin extends Plugin {

    @PluginMethod
    public void print(PluginCall call) {
        String name = call.getString("name", "Meal Planner");
        getActivity().runOnUiThread(() -> {
            try {
                WebView webView = getBridge().getWebView();
                // The web view's own background fills the page margins on printouts; keep it white.
                webView.setBackgroundColor(Color.WHITE);
                PrintManager printManager = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
                PrintDocumentAdapter inner = webView.createPrintDocumentAdapter(name);
                printManager.print(name, new FinishingAdapter(inner, call), new PrintAttributes.Builder().build());
            } catch (Exception e) {
                call.reject("Couldn't open printing: " + e.getMessage());
            }
        });
    }

    /** Passes everything to the web view's adapter and resolves the call when printing is done. */
    private static class FinishingAdapter extends PrintDocumentAdapter {
        private final PrintDocumentAdapter inner;
        private final PluginCall call;

        FinishingAdapter(PrintDocumentAdapter inner, PluginCall call) {
            this.inner = inner;
            this.call = call;
        }

        @Override
        public void onStart() {
            inner.onStart();
        }

        @Override
        public void onLayout(PrintAttributes oldAttributes, PrintAttributes newAttributes, CancellationSignal cancellationSignal, LayoutResultCallback callback, Bundle extras) {
            inner.onLayout(oldAttributes, newAttributes, cancellationSignal, callback, extras);
        }

        @Override
        public void onWrite(PageRange[] pages, ParcelFileDescriptor destination, CancellationSignal cancellationSignal, WriteResultCallback callback) {
            inner.onWrite(pages, destination, cancellationSignal, callback);
        }

        @Override
        public void onFinish() {
            inner.onFinish();
            call.resolve(new JSObject());
        }
    }
}
