package com.theornerymaker.mealplanner;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Our own plugins for printing, for links shared to the app, and for sharing recipes.
        registerPlugin(PrinterPlugin.class);
        registerPlugin(ShareTargetPlugin.class);
        registerPlugin(ShareOutPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
