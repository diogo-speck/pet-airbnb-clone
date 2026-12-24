package app.hospedapet.demo;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Deep link do e-mail de recuperação de senha
        // (app.hospedapet.demo://redefinir-senha#access_token=...).
        registerPlugin(DeepLinkPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
