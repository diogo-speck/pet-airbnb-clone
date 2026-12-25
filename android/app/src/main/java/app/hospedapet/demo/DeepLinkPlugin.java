package app.hospedapet.demo;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Deep link mínimo do HospedaPet (app.hospedapet.demo://...), usado pelo
 * e-mail de recuperação de senha: o link abre o APK e a URL completa
 * (com os tokens no fragmento) é entregue ao JavaScript, que leva para
 * a tela /redefinir-senha. Equivale ao appUrlOpen do @capacitor/app,
 * sem adicionar dependência nova.
 */
@CapacitorPlugin(name = "DeepLink")
public class DeepLinkPlugin extends Plugin {

    private String launchUrl;

    private static final String PREFS = "hospedapet-deeplink";
    private static final String KEY_CONSUMED = "consumedUrlHash";

    @Override
    public void load() {
        String url = dataString(getActivity().getIntent());
        // A intent do deep link fica retida na tarefa (singleTask):
        // sem consumir, toda abertura seguinte tentaria reabrir a tela
        // de nova senha com tokens velhos. Link já consumido é ignorado.
        launchUrl = url != null && !isConsumed(url) ? url : null;
    }

    private boolean isConsumed(String url) {
        SharedPreferences prefs =
            getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        return prefs.getInt(KEY_CONSUMED, 0) == url.hashCode();
    }

    private void markConsumed(String url) {
        getContext()
            .getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .edit()
            .putInt(KEY_CONSUMED, url.hashCode())
            .apply();
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        String url = dataString(intent);
        if (url == null) {
            return;
        }
        if (isConsumed(url)) {
            return;
        }
        launchUrl = url;
        JSObject data = new JSObject();
        data.put("url", url);
        // Retém até o JS assinar: app recém-aberto pelo link não perde a URL.
        notifyListeners("appUrlOpen", data, true);
    }

    @PluginMethod
    public void getLaunchUrl(PluginCall call) {
        JSObject result = new JSObject();
        if (launchUrl != null) {
            result.put("url", launchUrl);
            markConsumed(launchUrl);
            launchUrl = null;
        }
        call.resolve(result);
    }

    private String dataString(Intent intent) {
        if (intent == null) {
            return null;
        }
        Uri data = intent.getData();
        if (data == null || !"app.hospedapet.demo".equals(data.getScheme())) {
            return null;
        }
        return data.toString();
    }
}
