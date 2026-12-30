package app.gre.trek;

import android.app.Activity;
import android.os.Bundle;
import android.os.Build;
import android.graphics.Insets;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;
import java.io.IOException;
import java.io.ByteArrayInputStream;
import java.util.Collections;

public final class MainActivity extends Activity {
    private static final String BASE = "https://appassets.androidplatform.net/";
    private WebView page;

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        FrameLayout frame = new FrameLayout(this);
        frame.setBackgroundColor(0xfffffefa);
        if (Build.VERSION.SDK_INT >= 30) fitSystemBars(frame);
        page = new WebView(this);
        page.setBackgroundColor(0xfffffefa);
        page.setVerticalScrollBarEnabled(false);
        WebSettings prefs = page.getSettings();
        prefs.setJavaScriptEnabled(true);
        prefs.setDomStorageEnabled(true);
        prefs.setAllowContentAccess(false);
        prefs.setAllowFileAccess(false);
        prefs.setBlockNetworkLoads(true);
        prefs.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        prefs.setSupportZoom(false);
        page.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest req) {
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                String path = req.getUrl().toString();
                if (path.startsWith(BASE)) {
                    String name = path.substring(BASE.length());
                    if (name.matches("[A-Za-z0-9_-]+[.](html|css|js|png|woff2)")) {
                        String mime = name.endsWith(".js") ? "application/javascript" :
                            name.endsWith(".css") ? "text/css" : name.endsWith(".png") ? "image/png" :
                            name.endsWith(".woff2") ? "font/woff2" : "text/html";
                        String charset = mime.startsWith("text/") || name.endsWith(".js") ? "UTF-8" : null;
                        try {
                            return new WebResourceResponse(mime, charset, 200, "OK",
                                Collections.singletonMap("Cache-Control","no-store"), getAssets().open(name));
                        } catch (IOException missing) { /* Return a local 404 below. */ }
                    }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Missing",
                    Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
            }
        });
        frame.addView(page, new FrameLayout.LayoutParams(-1, -1));
        setContentView(frame);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }
        page.loadUrl(BASE + "index.html");
    }
    @android.annotation.TargetApi(30)
    private void fitSystemBars(FrameLayout frame) {
        getWindow().setDecorFitsSystemWindows(false);
        frame.setOnApplyWindowInsetsListener((view, windowInsets) -> {
            Insets in = windowInsets.getInsets(WindowInsets.Type.systemBars() |
                WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            view.setPadding(in.left, in.top, in.right, in.bottom);
            return WindowInsets.CONSUMED;
        });
    }
    private void handleBack() {
        page.evaluateJavascript("window.trekBack ? window.trekBack() : false", answer -> {
            if (!"true".equals(answer)) moveTaskToBack(true);
        });
    }
    @Override public void onBackPressed() { handleBack(); }
    @Override protected void onPause() { page.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); page.onResume(); }
    @Override protected void onDestroy() {
        ((FrameLayout)page.getParent()).removeView(page);
        page.destroy();
        super.onDestroy();
    }
}
