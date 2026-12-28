package com.jdac.tracker;

import android.content.Intent;
import android.os.Bundle;
import com.capacitorjs.plugins.pushnotifications.MessagingService;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * 28 Dec 2026: tells the server "this alert reached the phone", also when the app is closed (the second tick in HR Desk).
 * Showing the alert always comes first; anything that goes wrong with the tick is ignored.
 */
public class JdacMessagingService extends MessagingService {

    private static final String URL_RECEIPT = "https://jdac-tracker-api.jdaclogistics.workers.dev/api/alerts/r";

    // Runs on Firebase's own background thread for every message, app open or closed.
    @Override
    public void handleIntent(Intent intent) {
        super.handleIntent(intent);
        try {
            Bundle x = intent == null ? null : intent.getExtras();
            String k = x == null ? null : x.getString("k");
            if (k != null && k.matches("[0-9a-f]{32}")) tick(k);
        } catch (Throwable t) {
            // a missing tick must never affect the alert
        }
    }

    private static void tick(String k) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(URL_RECEIPT).openConnection();
        try {
            c.setConnectTimeout(5000);
            c.setReadTimeout(5000);
            c.setRequestMethod("POST");
            c.setDoOutput(true);
            c.setRequestProperty("Content-Type", "application/json");
            try (OutputStream o = c.getOutputStream()) {
                o.write(("{\"k\":\"" + k + "\",\"e\":\"got\",\"v\":\"phone\"}").getBytes("UTF-8"));
            }
            c.getResponseCode();
        } finally {
            c.disconnect();
        }
    }
}
