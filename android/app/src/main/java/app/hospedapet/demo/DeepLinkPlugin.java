package app.hospedapet.demo;

import android.content.Intent;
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

    @Override
    public void load() {
        launchUrl = dataString(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        String url = dataString(intent);
        if (url == null) {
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
        }
        call.resolve(result);
    }

    private String dataString(Intent intent) {
        if (intent == null) {
            return null;
        }
        Uri data = intent.getData();
        return data != null ? data.toString() : null;
    }
}
